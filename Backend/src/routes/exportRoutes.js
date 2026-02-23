const express = require("express");
const c = require("../controllers/exportController");
const { authRequired, managerOnly } = require("../middleware/auth");
const router = express.Router();
router.get("/", authRequired, managerOnly, c.list);

module.exports = router;
