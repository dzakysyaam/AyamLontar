const express = require("express");
const router = express.Router();
const service = require("../services/userService");
const { authRequired, adminOnly } = require("../middleware/auth");

router.get("/", authRequired, async (req, res, next) => {
  try {
    res.json(await service.listStaff());
  } catch (e) {
    next(e);
  }
});

router.post("/", authRequired, adminOnly, async (req, res, next) => {
  try {
    res.json(await service.createStaff(req.body));
  } catch (e) {
    next(e);
  }
});

router.put("/:id", authRequired, adminOnly, async (req, res, next) => {
  try {
    res.json(await service.updateStaff(req.params.id, req.body));
  } catch (e) {
    next(e);
  }
});

router.delete("/:id", authRequired, adminOnly, async (req, res, next) => {
  try {
    res.json(await service.deleteStaff(req.params.id));
  } catch (e) {
    next(e);
  }
});

module.exports = router;
