const svc = require("../services/categoryService");

/* ================= LIST PUBLIC ================= */
async function listPublic(req, res) {
  try {
    const rows = await svc.listCategories();
    // Filter hanya kategori yang active untuk publik
    const activeCategories = rows.filter((c) => c.is_active);
    res.json(activeCategories);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Server error"
    });
  }
}

/* ================= LIST ================= */
async function list(req, res) {
  try {
    const rows = await svc.listCategories();
    res.json(rows);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Server error"
    });
  }
}

/* ================= CREATE ================= */
async function create(req, res) {
  try {
    const row = await svc.createCategory(req.body);
    res.json(row);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Server error"
    });
  }
}

/* ================= UPDATE ================= */
async function update(req, res) {
  try {
    const row = await svc.updateCategory(req.params.id, req.body);
    res.json(row);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Server error"
    });
  }
}

/* ================= DELETE ================= */
async function remove(req, res) {
  try {
    const result = await svc.deleteCategory(req.params.id);
    res.json(result);
  } catch (e) {
    res.status(e.status || 500).json({
      message: e.message || "Server error"
    });
  }
}

module.exports = { list, listPublic, create, update, remove };
