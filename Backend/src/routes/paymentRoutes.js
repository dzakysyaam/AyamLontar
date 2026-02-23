const express = require('express');
const paymentController = require('../controllers/paymentController');
const router = express.Router();

router.post('/orders/:order_id/initialize', paymentController.initializePayment);

router.get('/status/:order_number', paymentController.checkStatus);

router.post('/webhook', paymentController.handleWebhook);

module.exports = router;
