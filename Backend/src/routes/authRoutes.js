const express = require("express");
const c = require("../controllers/authController");
const { authRequired } = require("../middleware/auth");
const router = express.Router();
router.post("/setup", c.setup);
router.post("/login", c.login);
router.get("/me", authRequired, c.me);

module.exports = router;
