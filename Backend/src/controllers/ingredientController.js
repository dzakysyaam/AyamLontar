const svc = require("../services/ingredientService");

async function list(req, res) {
  try {
    const rows = await svc.listIngredients();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function create(req, res) {
  try {
    const row = await svc.createIngredient(req.body);
    res.json(row);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message });
  }
}

async function update(req, res) {
  try {
    const row = await svc.updateIngredient(req.params.id, req.body);
    res.json(row);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message });
  }
}

async function remove(req, res) {
  try {
    const row = await svc.deleteIngredient(req.params.id);
    res.json(row);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message });
  }
}

module.exports = { list, create, update, remove };
