const express = require("express");
const c = require("../controllers/menuController");
const { authRequired, adminOnly } = require("../middleware/auth");
const { makeUploader } = require("../middleware/upload");
const router = express.Router();

const uploadMenuImage = makeUploader("menu").single("image");

router.get("/public", c.listPublic);

router.get("/", authRequired, c.list);
router.get("/barcode/:code", authRequired, c.getByBarcode);
router.get("/:id", authRequired, c.getById);
router.post("/", authRequired, adminOnly, uploadMenuImage, c.create);
router.put("/:id", authRequired, adminOnly, uploadMenuImage, c.update);
router.delete("/:id", authRequired, adminOnly, c.remove);

module.exports = router;
