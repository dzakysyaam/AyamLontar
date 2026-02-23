const svc = require("../services/orderService");
const db = require("../config/db");

async function create(req, res) {
  try {
    const order = await svc.createOrder({
      user_id: req.user.id,
      ...req.body
    });
    res.json(order);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Server error"
    });
  }
}

async function createCustomerOrder(req, res) {
  try {
    const order = await svc.createCustomerOrder({
      ...req.body
    });
    res.json(order);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Server error"
    });
  }
}

async function list(req, res) {
  try {
    const orders = await svc.listOrders({
      status: req.query.status,
      payment_method: req.query.payment_method, 
      start_date: req.query.start_date,
      end_date: req.query.end_date,
      limit: parseInt(req.query.limit || 50),
      offset: parseInt(req.query.offset || 0),
      include_items:
        req.query.include_items === "true" ||
        req.query.include_items === "1",
    });

    res.json(orders);
  } catch (e) {
    res
      .status(e.status || 500)
      .json({ message: e.message || "Server error" });
  }
}

async function getById(req, res) {
  try {
    const order = await svc.getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order tidak ditemukan" });
    }
    res.json(order);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Server error"
    });
  }
}

async function getByOrderNumber(req, res) {
  try {
    const { order_number } = req.params;
    const orderResult = await db.query(
      "SELECT id FROM orders WHERE order_number = $1",
      [order_number]
    );

    if (orderResult.rowCount === 0) {
      return res.status(404).json({ message: "Order tidak ditemukan" });
    }

    const order = await svc.getOrderById(orderResult.rows[0].id);
    res.json(order);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Server error"
    });
  }
}

async function cancel(req, res) {
  try {
    const order = await svc.cancelOrder({
      user_id: req.user.id,
      orderId: req.params.id,
      reason: req.body.reason
    });
    res.json(order);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Server error"
    });
  }
}

async function cancelCustomerOrder(req, res) {
  try {
    const order = await svc.cancelCustomerOrder({
      orderId: req.params.id,
      reason: req.body.reason || "Dibatalkan oleh customer"
    });
    res.json(order);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Server error"
    });
  }
}

async function summary(req, res) {
  try {
    const summary = await svc.getSalesSummary({
      start_date: req.query.start_date,
      end_date: req.query.end_date
    });
    res.json(summary);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Server error"
    });
  }
}

async function paymentReport(req, res) {
  try {
    const report = await svc.getPaymentReport({
      start_date: req.query.start_date,
      end_date: req.query.end_date,
      payment_method: req.query.payment_method
    });
    res.json(report);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Server error"
    });
  }
}

async function confirmCashPayment(req, res) {
  try {
    const order = await svc.confirmCashPayment({
      orderId: req.params.id,
      user_id: req.user.id,
      payment_amount: req.body.payment_amount,
      change_amount: req.body.change_amount
    });
    res.json(order);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Server error"
    });
  }
}

async function markDone(req, res) {
  try {
    const order = await svc.markOrderDone({
      orderId: req.params.id,
      user_id: req.user.id
    });
    res.json(order);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message });
  }
}


module.exports = {
  create,
  createCustomerOrder,
  list,
  getById,
  getByOrderNumber,
  cancel,
  cancelCustomerOrder,
  summary,
  paymentReport,
  confirmCashPayment,
  markDone,
};
