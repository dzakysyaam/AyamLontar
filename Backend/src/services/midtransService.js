const midtransClient = require("midtrans-client");
const db = require("../config/db");

const getSnapClient = () => {
  const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";

  return new midtransClient.Snap({
    isProduction: isProduction,
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    clientKey: process.env.MIDTRANS_CLIENT_KEY,
  });
};

async function initializePayment(order) {
  try {
    const snap = getSnapClient();

    const itemsResult = await db.query(
      `SELECT oi.*, m.name as menu_name, m.image_url
       FROM order_items oi
       LEFT JOIN menu_items m ON m.id = oi.menu_item_id
       WHERE oi.order_id = $1`,
      [order.id]
    );

    let itemsSubtotal = 0;
    const itemDetails = itemsResult.rows.map((item) => {
      const itemPrice = Math.round(item.price);
      const itemQuantity = parseInt(item.quantity);
      const itemTotal = itemPrice * itemQuantity;
      itemsSubtotal += itemTotal;

      return {
        id: String(item.menu_item_id || `item-${item.menu_item_id}`),
        price: itemPrice,
        quantity: itemQuantity,
        name: item.menu_name || "Menu Item",
      };
    });

    const tax = Math.round(itemsSubtotal * 0.10);
    const totalAmount = itemsSubtotal + tax;

    itemDetails.push({
      id: "TAX",
      price: tax,
      quantity: 1,
      name: "Pajak 10%)",
    });

    const sumOfItems = itemDetails.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const finalGrossAmount = sumOfItems;

    console.log("Midtrans validation:", {
      itemsSubtotal,
      tax,
      calculated_total: totalAmount,
      sum_of_items: sumOfItems,
      final_gross_amount: finalGrossAmount,
      difference: Math.abs(totalAmount - sumOfItems),
    });

    const parameter = {
      transaction_details: {
        order_id: order.order_number,
        gross_amount: finalGrossAmount,
      },
      item_details: itemDetails,
      customer_details: {
        first_name: order.customer_name || "Customer",
        email: order.customer_email || "customer@example.com",
        phone: order.customer_phone || "",
      },
      callbacks: {
        finish:
          process.env.MIDTRANS_FINISH_REDIRECT_URL ||
          "http://localhost:5000/order/success",
        unfinish:
          process.env.MIDTRANS_UNFINISH_REDIRECT_URL ||
          "http://localhost:5000/order/success",
        error:
          process.env.MIDTRANS_ERROR_REDIRECT_URL ||
          "http://localhost:5000/order/success",
      },
    };

    const transaction = await snap.createTransaction(parameter);

    await db.query(
      `INSERT INTO payments(
        order_id, 
        payment_method, 
        amount, 
        status, 
        midtrans_order_id,
        midtrans_transaction_status
      ) VALUES($1, $2, $3, $4, $5, $6)
      ON CONFLICT (order_id) 
      DO UPDATE SET
        midtrans_order_id = EXCLUDED.midtrans_order_id,
        midtrans_transaction_status = EXCLUDED.midtrans_transaction_status,
        updated_at = now()`,
      [
        order.id,
        "midtrans",
        totalAmount,
        "pending",
        order.order_number,
        "pending",
      ]
    );

    return {
      token: transaction.token,
      redirect_url: transaction.redirect_url,
      order_id: order.order_number,
    };
  } catch (error) {
    console.error("Midtrans initialization error:", error);
    throw new Error(`Gagal initialize payment: ${error.message}`);
  }
}

async function handleNotification(notificationJson) {
  try {
    const snap = getSnapClient();

    const statusResponse = await snap.transaction.notification(
      notificationJson
    );

    const orderId = statusResponse.order_id;
    const transactionStatus = statusResponse.transaction_status;
    const fraudStatus = statusResponse.fraud_status;

    console.log(
      `Midtrans notification: Order ${orderId} - Status: ${transactionStatus}`
    );

    const orderResult = await db.query(
      "SELECT id FROM orders WHERE order_number = $1",
      [orderId]
    );

    if (orderResult.rowCount === 0) {
      console.error(`Order not found: ${orderId}`);
      return { error: "Order not found" };
    }

    const order = orderResult.rows[0];

    let paymentStatus = "pending";
    let orderStatus = "pending";

    if (transactionStatus === "capture" || transactionStatus === "settlement") {
      if (fraudStatus === "accept") {
        paymentStatus = "settlement";
        orderStatus = "completed";
      } else {
        paymentStatus = "deny";
        orderStatus = "cancelled";
      }
    } else if (
      transactionStatus === "cancel" ||
      transactionStatus === "deny" ||
      transactionStatus === "expire"
    ) {
      paymentStatus = transactionStatus;
      orderStatus = "cancelled";
    } else if (transactionStatus === "pending") {
      paymentStatus = "pending";
      orderStatus = "pending";
    }

    const existingPaymentResult = await db.query(
      "SELECT id, status FROM payments WHERE order_id = $1 ORDER BY created_at DESC LIMIT 1",
      [order.id]
    );

    if (existingPaymentResult.rowCount === 0) {
      console.warn(
        `No payment record found for order ${order.id}, creating new one`
      );
      const paymentAmount = statusResponse.gross_amount
        ? Math.round(parseFloat(statusResponse.gross_amount))
        : 0;

      await db.query(
        `INSERT INTO payments (
          order_id, payment_method, amount, status,
          midtrans_order_id, midtrans_transaction_id, midtrans_transaction_status,
          midtrans_payment_type, midtrans_va_number, midtrans_bank,
          midtrans_expiry_time, midtrans_metadata
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [
          order.id,
          "midtrans",
          paymentAmount,
          paymentStatus,
          statusResponse.order_id || null,
          statusResponse.transaction_id || null,
          transactionStatus,
          statusResponse.payment_type || null,
          statusResponse.va_numbers?.[0]?.va_number || null,
          statusResponse.va_numbers?.[0]?.bank || null,
          statusResponse.expiry_time
            ? new Date(statusResponse.expiry_time)
            : null,
          JSON.stringify(statusResponse),
        ]
      );
    } else {
      const existingPayment = existingPaymentResult.rows[0];
      if (existingPayment.status !== paymentStatus) {
        console.log(
          `Updating payment status from ${existingPayment.status} to ${paymentStatus}`
        );
        const paymentAmount = statusResponse.gross_amount
          ? Math.round(parseFloat(statusResponse.gross_amount))
          : null;

        await db.query(
          `UPDATE payments 
           SET 
             status = $1,
             amount = COALESCE($2, amount),
             midtrans_transaction_id = $3,
             midtrans_transaction_status = $4,
             midtrans_payment_type = $5,
             midtrans_va_number = $6,
             midtrans_bank = $7,
             midtrans_expiry_time = $8,
             midtrans_metadata = $9,
             updated_at = now()
           WHERE order_id = $10`,
          [
            paymentStatus,
            paymentAmount,
            statusResponse.transaction_id || null,
            transactionStatus,
            statusResponse.payment_type || null,
            statusResponse.va_numbers?.[0]?.va_number || null,
            statusResponse.va_numbers?.[0]?.bank || null,
            statusResponse.expiry_time
              ? new Date(statusResponse.expiry_time)
              : null,
            JSON.stringify(statusResponse),
            order.id,
          ]
        );
      } else {
        console.log(
          `Payment status unchanged (${paymentStatus}), skipping update`
        );
      }
    }
    await db.query(
      "UPDATE orders SET status = $1, updated_at = now() WHERE id = $2",
      [orderStatus, order.id]
    );

    if (paymentStatus === "settlement" && orderStatus === "completed") {
      const itemsResult = await db.query(
        "SELECT menu_item_id, quantity FROM order_items WHERE order_id = $1",
        [order.id]
      );

      for (const item of itemsResult.rows) {
        await db.query(
          "UPDATE menu_items SET stock = stock - $1 WHERE id = $2",
          [item.quantity, item.menu_item_id]
        );
      }
    }
    return {
      order_id: orderId,
      status: paymentStatus,
      message: "Notification processed successfully",
    };
  } catch (error) {
    console.error("Midtrans notification error:", error);
    throw new Error(`Gagal process notification: ${error.message}`);
  }
}

async function checkTransactionStatus(orderNumber) {
  try {
    const snap = getSnapClient();
    const statusResponse = await snap.transaction.status(orderNumber);

    return statusResponse;
  } catch (error) {
    console.error("Midtrans status check error:", error);
    throw new Error(`Gagal check status: ${error.message}`);
  }
}

module.exports = {
  initializePayment,
  handleNotification,
  checkTransactionStatus,
};
