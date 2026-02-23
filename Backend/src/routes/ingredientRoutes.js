const express = require("express");
const c = require("../controllers/ingredientController");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.get("/", authRequired, c.list);
router.post("/", authRequired, adminOnly, c.create);
router.put("/:id", authRequired, adminOnly, c.update);
router.delete("/:id", authRequired, adminOnly, c.remove);

module.exports = router;
