const paymentService = require('../services/midtransService');
const orderService = require('../services/orderService');

// Initialize Midtrans payment untuk order
async function initializePayment(req, res) {
  try {
    const { order_id } = req.params;

    const order = await orderService.getOrderById(order_id);
    if (!order) {
      return res.status(404).json({ message: 'Order tidak ditemukan' });
    }

    if (order.payment && order.payment.status !== 'pending' && order.payment.status !== 'expire') {
      return res.status(400).json({ 
        message: 'Order sudah memiliki payment yang aktif',
        payment: order.payment 
      });
    }

    const paymentData = await paymentService.initializePayment(order);

    res.json({
      success: true,
      data: paymentData,
    });
  } catch (error) {
    console.error('Initialize payment error:', error);
    res.status(500).json({ 
      message: error.message || 'Gagal initialize payment' 
    });
  }
}

async function handleWebhook(req, res) {
  try {
    console.log('=== Midtrans Webhook Received ===');
    console.log('Headers:', JSON.stringify(req.headers, null, 2));
    console.log('Body:', JSON.stringify(req.body, null, 2));
    console.log('Timestamp:', new Date().toISOString());
    
    const notificationJson = req.body;
    
    if (!notificationJson || typeof notificationJson !== 'object') {
      console.error('Invalid webhook payload:', notificationJson);
      return res.status(400).json({ 
        error: 'Invalid payload',
        message: 'Webhook payload must be a valid JSON object'
      });
    }

    const result = await paymentService.handleNotification(notificationJson);
    
    console.log('Webhook processed successfully:', result);
    console.log('================================');

    res.status(200).json({
      success: true,
      message: 'Webhook processed successfully',
      data: result
    });
  } catch (error) {
    console.error('=== Webhook Error ===');
    console.error('Error:', error);
    console.error('Stack:', error.stack);
    console.error('====================');

    res.status(200).json({ 
      success: false,
      error: error.message || 'Error processing webhook',
      message: 'Webhook received but processing failed. Check server logs.'
    });
  }
}

async function checkStatus(req, res) {
  try {
    const { order_number } = req.params;

    const status = await paymentService.checkTransactionStatus(order_number);

    res.json({
      success: true,
      data: status,
    });
  } catch (error) {
    console.error('Check status error:', error);
    res.status(500).json({ 
      message: error.message || 'Gagal check status' 
    });
  }
}

module.exports = {
  initializePayment,
  handleWebhook,
  checkStatus,
};
