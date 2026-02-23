const express = require("express");
const c = require("../controllers/attendanceController");
const { authRequired } = require("../middleware/auth");

const router = express.Router();

router.get("/", authRequired, c.list);

router.post("/check-in", authRequired, c.checkIn);
router.post("/check-out/:id", authRequired, c.checkOut);

module.exports = router;
