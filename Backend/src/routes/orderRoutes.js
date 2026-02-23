const express = require("express");
const c = require("../controllers/orderController");
const { authRequired, managerOnly } = require("../middleware/auth");
const router = express.Router();

router.post("/public", c.createCustomerOrder);
router.get("/public/:id", c.getById); 
router.get("/public/number/:order_number", c.getByOrderNumber); 
router.post("/public/:id/cancel", c.cancelCustomerOrder); 

router.post("/", authRequired, c.create);
router.get("/", authRequired, c.list);
router.get("/summary", authRequired, c.summary);
router.get("/payment-report", authRequired, c.paymentReport); 
router.get("/:id", authRequired, c.getById);
router.post("/:id/cancel", authRequired, managerOnly, c.cancel);
router.post("/:id/confirm-cash-payment", authRequired, c.confirmCashPayment);

router.patch("/:id/mark-done", authRequired, c.markDone); 

module.exports = router;

