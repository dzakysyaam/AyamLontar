 const express = require("express");
const router = express.Router();

const { authRequired } = require("../middleware/auth");
const shiftController = require("../controllers/shiftController");

router.get("/current", authRequired, shiftController.getCurrentShift);

router.post("/open", authRequired, shiftController.openShift);

router.post("/close", authRequired, shiftController.closeShift);

module.exports = router;