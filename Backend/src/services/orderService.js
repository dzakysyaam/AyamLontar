const db = require("../config/db");
const shiftSvc = require("./shiftService");
const exportSvc = require("./exportService");
const audit = require("./auditService");
const realtime = require("../utils/realtime");

function generateOrderNumber() {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, "");
  const timeStr = date.getTime().toString().slice(-6);
  return `ORD-${dateStr}-${timeStr}`;
}

const { getFinalMenuPrice } = require("./promotionHelper");

async function createCustomerOrder({
  items,
  notes,
  customer_name,
  customer_email,
  customer_phone,
  order_type,
  table_number,
  include_tax = true,
}) {
  if (!items || !Array.isArray(items) || items.length === 0) {
    const err = new Error("Items wajib diisi");
    err.status = 400;
    throw err;
  }

  const orderNumber = generateOrderNumber();
  let subtotal = 0;

  for (const item of items) {
    const menuRes = await db.query(
      "SELECT price, stock, name FROM menu_items WHERE id=$1 AND is_active=true",
      [item.menu_item_id]
    );

    if (!menuRes.rowCount) {
      const err = new Error(`Menu item tidak ditemukan`);
      err.status = 404;
      throw err;
    }

    const menu = menuRes.rows[0];

    if (menu.stock < item.quantity) {
      const err = new Error(`Stok ${menu.name} tidak cukup`);
      err.status = 400;
      throw err;
    }

    const { finalPrice } = await getFinalMenuPrice(
      item.menu_item_id,
      menu.price
    );

    subtotal += finalPrice * item.quantity;
  }

  const tax = include_tax ? Math.round(subtotal * 0.1) : 0;
  const totalAmount = subtotal + tax;

  await db.query("BEGIN");
  try {
    const orderResult = await db.query(
      `
      INSERT INTO orders(
        order_number,
        total_amount,
        status,
        order_type,
        table_number,
        notes
      )
      VALUES ($1,$2,'pending',$3,$4,$5)
      RETURNING *
      `,
      [
        orderNumber,
        totalAmount,
        order_type,
        order_type === "dine-in" ? table_number : null,
        notes || null,
      ]
    );

    const order = orderResult.rows[0];

    for (const item of items) {
      const menuRes = await db.query(
        "SELECT price FROM menu_items WHERE id=$1",
        [item.menu_item_id]
      );

      const { finalPrice } = await getFinalMenuPrice(
        item.menu_item_id,
        menuRes.rows[0].price
      );

      const itemSubtotal = finalPrice * item.quantity;

      await db.query(
        `
        INSERT INTO order_items
          (order_id, menu_item_id, quantity, price, subtotal, notes)
        VALUES
          ($1,$2,$3,$4,$5,$6)
        `,
        [
          order.id,
          item.menu_item_id,
          item.quantity,
          finalPrice,
          itemSubtotal,
          item.notes || null,
        ]
      );
    }

    await db.query("COMMIT");

    return await getOrderById(order.id);
  } catch (e) {
    await db.query("ROLLBACK");
    throw e;
  }
} 

async function createOrder({
  user_id,
  items,
  notes,
  payment_method,
  payment_amount,
}) {
  if (!items || !Array.isArray(items) || items.length === 0) {
    const err = new Error("Items wajib diisi");
    err.status = 400;
    throw err;
  }

  const orderNumber = generateOrderNumber();

  const currentShift = await shiftSvc.getCurrentShift(user_id);
  if (!currentShift) {
    const err = new Error(
      "Shift belum dibuka. Silakan buka shift terlebih dahulu."
    );
    err.status = 400;
    throw err;
  }

  let totalAmount = 0;
  for (const item of items) {
    const menuItem = await db.query(
      "SELECT price, stock, name FROM menu_items WHERE id=$1 AND is_active=true",
      [item.menu_item_id]
    );
    if (menuItem.rowCount === 0) {
      const err = new Error(`Menu item ${item.menu_item_id} tidak ditemukan`);
      err.status = 404;
      throw err;
    }
    if (menuItem.rows[0].stock < item.quantity) {
      const err = new Error(`Stok ${menuItem.rows[0].name} tidak cukup`);
      err.status = 400;
      throw err;
    }
    totalAmount += menuItem.rows[0].price * item.quantity;
  }

  if ((payment_method || "cash") === "cash") {
    const pay = parseInt(payment_amount ?? 0, 10);
    if (pay < totalAmount) {
      const err = new Error("Jumlah bayar kurang dari total.");
      err.status = 400;
      throw err;
    }
  }

  await db.query("BEGIN");
  try {
    const orderResult = await db.query(
      `INSERT INTO orders(order_number, user_id, shift_id, total_amount, status, notes)
       VALUES($1, $2, $3, $4, 'completed', $5)
       RETURNING id, order_number, total_amount, status, created_at, shift_id`,
      [
        orderNumber,
        user_id || null,
        currentShift.id,
        totalAmount,
        notes || null,
      ]
    );
    const order = orderResult.rows[0];

    for (const item of items) {
      const menuItem = await db.query(
        "SELECT price FROM menu_items WHERE id=$1",
        [item.menu_item_id]
      );
      const price = menuItem.rows[0].price;
      const subtotal = price * item.quantity;

      await db.query(
        `INSERT INTO order_items(order_id, menu_item_id, quantity, price, subtotal, notes)
         VALUES($1, $2, $3, $4, $5, $6)`,
        [
          order.id,
          item.menu_item_id,
          item.quantity,
          price,
          subtotal,
          item.notes || null,
        ]
      );

      await db.query("UPDATE menu_items SET stock = stock - $1 WHERE id = $2", [
        item.quantity,
        item.menu_item_id,
      ]);
    }

    const changeAmount = (payment_amount || totalAmount) - totalAmount;
    await db.query(
      `INSERT INTO payments(order_id, payment_method, amount, change_amount, status)
       VALUES($1, $2, $3, $4, 'completed')`,
      [
        order.id,
        payment_method || "cash",
        totalAmount, 
        changeAmount,
      ]
    );

    await db.query("COMMIT");

    const fullOrder = await getOrderById(order.id);

    const exportInfo = await exportSvc
      .generateOrderExcel(order.id)
      .catch(() => null);
    if (exportInfo) {
      fullOrder.export_url = exportInfo.url;
      fullOrder.export_file = exportInfo.file_name;
    }

    await audit.log({
      user_id,
      action: "order.created",
      entity: "orders",
      entity_id: order.id,
      metadata: {
        order_number: order.order_number,
        total_amount: totalAmount,
        payment_method: payment_method || "cash",
      },
    });

    realtime.emit("order.created", { order: fullOrder });
    realtime.emit("menu.updated", { reason: "stock_change" });

    return fullOrder;
  } catch (e) {
    await db.query("ROLLBACK");
    throw e;
  }
}

async function getOrderById(orderId) {
  const orderResult = await db.query(
    `SELECT o.*, u.username, u.full_name
     FROM orders o
     LEFT JOIN users u ON u.id = o.user_id
     WHERE o.id = $1`,
    [orderId]
  );
  if (orderResult.rowCount === 0) return null;

  const order = orderResult.rows[0];

  const itemsResult = await db.query(
    `SELECT oi.*, m.name as menu_name, m.image_url
     FROM order_items oi
     LEFT JOIN menu_items m ON m.id = oi.menu_item_id
     WHERE oi.order_id = $1
     ORDER BY oi.created_at`,
    [orderId]
  );

  order.items = itemsResult.rows;

  const paymentResult = await db.query(
    `SELECT 
      id,
      order_id,
      payment_method,
      amount,
      change_amount,
      status,
      payment_reference,
      midtrans_order_id,
      midtrans_transaction_id,
      midtrans_transaction_status,
      midtrans_payment_type,
      midtrans_va_number,
      midtrans_bank,
      midtrans_expiry_time,
      midtrans_metadata,
      created_at,
      updated_at
     FROM payments 
     WHERE order_id = $1 
     ORDER BY created_at DESC 
     LIMIT 1`,
    [orderId]
  );
  order.payment = paymentResult.rowCount ? paymentResult.rows[0] : null;

  if (order.payment && order.payment.midtrans_metadata) {
    try {
      order.payment.midtrans_metadata =
        typeof order.payment.midtrans_metadata === "string"
          ? JSON.parse(order.payment.midtrans_metadata)
          : order.payment.midtrans_metadata;
    } catch (e) {}
  }

  const exportResult = await db.query(
    `SELECT file_name, created_at
     FROM transaction_exports
     WHERE order_id=$1
     ORDER BY created_at DESC
     LIMIT 1`,
    [orderId]
  );
  if (exportResult.rowCount) {
    order.export_file = exportResult.rows[0].file_name;
    order.export_url = `/exports/${exportResult.rows[0].file_name}`;
  }

  return order;
}

async function listOrders({
  status,
  payment_method,
  start_date,
  end_date,
  limit = 50,
  offset = 0,
  include_items = false,
} = {}) {

  let query = `
    SELECT 
      o.*,
      u.username,
      u.full_name,
      p.payment_method,
      p.status AS payment_status,
      p.created_at AS payment_created_at
    FROM orders o
    LEFT JOIN users u ON u.id = o.user_id
    LEFT JOIN LATERAL (
      SELECT payment_method, status, created_at
      FROM payments
      WHERE order_id = o.id
      ORDER BY created_at DESC
      LIMIT 1
    ) p ON true
    WHERE 1=1
  `;

  const params = [];
  let i = 1;

  if (status) {
    query += ` AND o.status = $${i++}`;
    params.push(status);
  }

  if (payment_method === "cash") {
    
    query += `
      AND (
        (o.status = 'pending' AND p.payment_method IS NULL)
        OR
        (o.status = 'completed' AND p.payment_method = 'cash')
      )
    `;
  }

  if (payment_method === "qris" || payment_method === "midtrans") {
    query += `
      AND o.status = 'completed'
      AND p.payment_method = 'midtrans'
    `;
  }

  if (start_date) {
    query += ` AND o.created_at >= $${i++}::timestamp`;
    params.push(`${start_date} 00:00:00`);
  }

  if (end_date) {
    query += ` AND o.created_at <= $${i++}::timestamp`;
    params.push(`${end_date} 23:59:59`);
  }

  query += ` ORDER BY o.created_at DESC LIMIT $${i++} OFFSET $${i++}`;
  params.push(limit, offset);

  const result = await db.query(query, params);
  const orders = result.rows;

  if (include_items && orders.length > 0) {
    const orderIds = orders.map(o => o.id);

    const itemsResult = await db.query(
      `
      SELECT 
        oi.order_id,
        oi.*,
        m.name AS menu_name,
        m.image_url
      FROM order_items oi
      LEFT JOIN menu_items m ON m.id = oi.menu_item_id
      WHERE oi.order_id = ANY($1::uuid[])
      ORDER BY oi.order_id, oi.created_at
      `,
      [orderIds]
    );

    const map = {};
    itemsResult.rows.forEach(item => {
      map[item.order_id] ||= [];
      map[item.order_id].push(item);
    });

    orders.forEach(order => {
      order.items = map[order.id] || [];
    });
  }

  return orders;
}

async function cancelOrder({ user_id, orderId, reason }) {
  const orderResult = await db.query("SELECT status FROM orders WHERE id=$1", [
    orderId,
  ]);
  if (orderResult.rowCount === 0) {
    const err = new Error("Order tidak ditemukan");
    err.status = 404;
    throw err;
  }

  if (orderResult.rows[0].status === "cancelled") {
    const err = new Error("Order sudah dibatalkan");
    err.status = 400;
    throw err;
  }

  const itemsResult = await db.query(
    "SELECT menu_item_id, quantity FROM order_items WHERE order_id=$1",
    [orderId]
  );
  for (const item of itemsResult.rows) {
    await db.query("UPDATE menu_items SET stock = stock + $1 WHERE id = $2", [
      item.quantity,
      item.menu_item_id,
    ]);
  }

  await db.query(
    "UPDATE orders SET status='cancelled', notes=COALESCE(notes || E'\\n', '') || $1 WHERE id=$2",
    [`[DIBATALKAN: ${reason || "Tidak ada alasan"}]`, orderId]
  );

  const updated = await getOrderById(orderId);
  await audit.log({
    user_id,
    action: "order.cancelled",
    entity: "orders",
    entity_id: orderId,
    metadata: { reason: reason || null },
  });
  realtime.emit("order.cancelled", { order: updated });
  return updated;
}

async function cancelCustomerOrder({ orderId, reason }) {
  const orderResult = await db.query(
    `SELECT o.status, o.user_id, 
     (SELECT COUNT(*) FROM payments WHERE order_id = o.id) as payment_count
     FROM orders o WHERE id=$1`,
    [orderId]
  );

  if (orderResult.rowCount === 0) {
    const err = new Error("Order tidak ditemukan");
    err.status = 404;
    throw err;
  }

  const order = orderResult.rows[0];

  if (order.status === "cancelled") {
    const err = new Error("Order sudah dibatalkan");
    err.status = 400;
    throw err;
  }

  if (order.status !== "pending") {
    const err = new Error(
      "Hanya pesanan dengan status pending yang dapat dibatalkan"
    );
    err.status = 400;
    throw err;
  }

  if (order.payment_count > 0) {
    const err = new Error(
      "Pesanan yang sudah memiliki pembayaran tidak dapat dibatalkan"
    );
    err.status = 400;
    throw err;
  }

  const itemsResult = await db.query(
    "SELECT menu_item_id, quantity FROM order_items WHERE order_id=$1",
    [orderId]
  );
  for (const item of itemsResult.rows) {
    await db.query("UPDATE menu_items SET stock = stock + $1 WHERE id = $2", [
      item.quantity,
      item.menu_item_id,
    ]);
  }

  await db.query(
    "UPDATE orders SET status='cancelled', notes=COALESCE(notes || E'\\n', '') || $1 WHERE id=$2",
    [`[DIBATALKAN OLEH CUSTOMER: ${reason || "Tidak ada alasan"}]`, orderId]
  );

  const updated = await getOrderById(orderId);
  realtime.emit("order.cancelled", { order: updated });
  return updated;
}

async function getSalesSummary({ start_date, end_date } = {}) {
  let where = `WHERE status = 'completed'`;
  const params = [];
  let i = 1;

  if (start_date) {
    where += ` AND created_at >= $${i}::timestamp`;
    params.push(`${start_date} 00:00:00`);
    i++;
  }

  if (end_date) {
    where += ` AND created_at <= $${i}::timestamp`;
    params.push(`${end_date} 23:59:59`);
    i++;
  }

  const summaryQuery = `
    SELECT 
      COUNT(DISTINCT o.id) AS total_orders,
      COALESCE(SUM(COALESCE(p.amount, o.total_amount)), 0) AS total_revenue,
      COALESCE(AVG(COALESCE(p.amount, o.total_amount)), 0) AS avg_order_value
    FROM orders o
    LEFT JOIN LATERAL (
      SELECT amount
      FROM payments 
      WHERE order_id = o.id 
      ORDER BY created_at DESC 
      LIMIT 1
    ) p ON true
    ${where}
  `;

  const summaryResult = await db.query(summaryQuery, params);

  let paymentWhere = `WHERE o.status = 'completed'`;
  const paymentParams2 = [];
  let k = 1;

  if (start_date) {
    paymentWhere += ` AND o.created_at >= $${k}::timestamp`;
    paymentParams2.push(`${start_date} 00:00:00`);
    k++;
  }

  if (end_date) {
    paymentWhere += ` AND o.created_at <= $${k}::timestamp`;
    paymentParams2.push(`${end_date} 23:59:59`);
    k++;
  }

  const paymentQuery = `
    SELECT 
      p.payment_method,
      COUNT(DISTINCT p.order_id) AS count,
      COALESCE(SUM(p.amount),0) AS total
    FROM payments p
    INNER JOIN orders o ON o.id = p.order_id
    ${paymentWhere}
    GROUP BY p.payment_method
  `;

  const paymentStats = await db.query(paymentQuery, paymentParams2);

  return {
    ...summaryResult.rows[0],
    payment_methods: paymentStats.rows,
  };
}

async function getPaymentReport({ start_date, end_date, payment_method } = {}) {
  let where = `WHERE o.status = 'completed'`;
  const params = [];
  let i = 1;

  if (start_date) {
    where += ` AND o.created_at >= $${i}::timestamp`;
    params.push(`${start_date} 00:00:00`);
    i++;
  }

  if (end_date) {
    where += ` AND o.created_at <= $${i}::timestamp`;
    params.push(`${end_date} 23:59:59`);
    i++;
  }

  if (payment_method) {
    where += ` AND p.payment_method = $${i}`;
    params.push(payment_method);
    i++;
  }

  const query = `
    SELECT 
      o.id,
      o.order_number,
      o.total_amount,
      o.status as order_status,
      o.created_at,
      u.username,
      u.full_name,
      p.id as payment_id,
      p.payment_method,
      p.amount as payment_amount,
      p.status as payment_status,
      p.midtrans_order_id,
      p.midtrans_transaction_id,
      p.midtrans_transaction_status,
      p.midtrans_payment_type,
      p.midtrans_va_number,
      p.midtrans_bank,
      p.midtrans_expiry_time,
      p.midtrans_metadata,
      p.created_at as payment_created_at,
      p.updated_at as payment_updated_at
    FROM orders o
    LEFT JOIN users u ON u.id = o.user_id
    LEFT JOIN LATERAL (
      SELECT id, payment_method, amount, status, midtrans_order_id, midtrans_transaction_id,
             midtrans_transaction_status, midtrans_payment_type, midtrans_va_number,
             midtrans_bank, midtrans_expiry_time, midtrans_metadata, created_at, updated_at
      FROM payments 
      WHERE order_id = o.id 
      ORDER BY created_at DESC 
      LIMIT 1
    ) p ON true
    ${where}
    ORDER BY o.created_at DESC
  `;

  const result = await db.query(query, params);

  return result.rows.map((row) => {
    if (row.midtrans_metadata) {
      try {
        row.midtrans_metadata =
          typeof row.midtrans_metadata === "string"
            ? JSON.parse(row.midtrans_metadata)
            : row.midtrans_metadata;
      } catch (e) {}
    }
    return row;
  });
}

async function confirmCashPayment({
  orderId,
  user_id,
  payment_amount,
  change_amount,
}) {
  // Get order
  const orderResult = await db.query(
    `SELECT id, order_number, status, total_amount, user_id 
     FROM orders WHERE id = $1`,
    [orderId]
  );

  if (orderResult.rowCount === 0) {
    const err = new Error("Order tidak ditemukan");
    err.status = 404;
    throw err;
  }

  const order = orderResult.rows[0];

  if (order.status !== "pending") {
    const err = new Error(
      `Order sudah ${order.status}. Tidak bisa dikonfirmasi.`
    );
    err.status = 400;
    throw err;
  }

  const existingPayment = await db.query(
    `SELECT id FROM payments WHERE order_id = $1`,
    [orderId]
  );

  if (existingPayment.rowCount > 0) {
    const err = new Error("Payment sudah ada untuk order ini");
    err.status = 400;
    throw err;
  }

  const totalAmount = Number(order.total_amount);
  const payAmount = Number(payment_amount || totalAmount);
  const changeAmount = Number(change_amount || 0);

  if (payAmount < totalAmount) {
    const err = new Error("Jumlah pembayaran kurang dari total order");
    err.status = 400;
    throw err;
  }

  const itemsResult = await db.query(
    `SELECT menu_item_id, quantity FROM order_items WHERE order_id = $1`,
    [orderId]
  );

  await db.query("BEGIN");
  try {
    await db.query(
      `UPDATE orders SET status = 'completed', user_id = $1 WHERE id = $2`,
      [user_id, orderId]
    );

    await db.query(
      `INSERT INTO payments(order_id, payment_method, amount, change_amount, status)
       VALUES($1, 'cash', $2, $3, 'completed')`,
      [orderId, totalAmount, changeAmount] // Store total order amount, not payment amount
    );

    for (const item of itemsResult.rows) {
      await db.query(`UPDATE menu_items SET stock = stock - $1 WHERE id = $2`, [
        item.quantity,
        item.menu_item_id,
      ]);
    }

    await db.query("COMMIT");

    const fullOrder = await getOrderById(orderId);

    realtime.emit("order.created", { order: fullOrder });
    realtime.emit("menu.updated", { reason: "stock_change" });

    await audit.log({
      user_id,
      action: "order.payment_confirmed",
      entity: "orders",
      entity_id: orderId,
      metadata: {
        order_number: order.order_number,
        payment_method: "cash",
        payment_amount: payAmount,
        change_amount: changeAmount,
      },
    });

    
    return fullOrder;
  } catch (e) {
    await db.query("ROLLBACK");
    throw e;
  }
}

async function markOrderDone({ orderId }) {
  const result = await db.query(
    `
    UPDATE orders
    SET is_finished = true
    WHERE id = $1
    RETURNING *
    `,
    [orderId]
  );

  if (result.rowCount === 0) {
    const err = new Error("Order tidak ditemukan");
    err.status = 404;
    throw err;
  }

  return result.rows[0];
}

module.exports = {
  createOrder,
  createCustomerOrder,
  getOrderById,
  listOrders,
  cancelOrder,
  cancelCustomerOrder,
  getSalesSummary,
  getPaymentReport,
  confirmCashPayment,
  markOrderDone,
};
