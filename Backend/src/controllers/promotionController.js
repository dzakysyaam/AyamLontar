const svc = require("../services/promotionService");

async function list(req, res) {
  try {
    const rows = await svc.listPromotions();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function create(req, res) {
  try {
    const row = await svc.createPromotion(req.body);
    res.json(row);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message });
  }
}

async function update(req, res) {
  try {
    const row = await svc.updatePromotion(req.params.id, req.body);
    res.json(row);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message });
  }
}

async function remove(req, res) {
  try {
    const row = await svc.deletePromotion(req.params.id);
    res.json(row);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message });
  }
}


async function listPublic(req, res) {
  try {
    const rows = await svc.listActivePromotionsPublic();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = {
  list,
  create,
  update,
  remove,
  listPublic,
};
