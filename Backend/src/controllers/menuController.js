const svc = require("../services/menuService");

async function listPublic(req, res) {
  try {
    const rows = await svc.listMenu();
    // Filter hanya menu yang active untuk publik
    const activeMenus = rows.filter((m) => m.is_active);
    res.json(activeMenus);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message || "Server error" });
  }
}

async function list(req, res) {
  try {
    const rows = await svc.listMenu();
    res.json(rows);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message || "Server error" });
  }
}

async function getById(req, res) {
  try {
    const menu = await svc.getMenuById(req.params.id);
    if (!menu) {
      return res.status(404).json({ message: "Menu tidak ditemukan" });
    }
    res.json(menu);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message || "Server error" });
  }
}

async function getByBarcode(req, res) {
  try {
    const menu = await svc.getMenuByBarcode(req.params.code);
    if (!menu) return res.status(404).json({ message: "Menu tidak ditemukan" });
    res.json(menu);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message || "Server error" });
  }
}

async function create(req, res) {
  try {
    const payload = { ...(req.body || {}) };
    if (req.file) {
      payload.image_url = `/uploads/menu/${req.file.filename}`;
    }
    const row = await svc.createMenu(payload);
    res.json(row);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message || "Server error" });
  }
}

async function update(req, res) {
  try {
    const payload = { ...(req.body || {}) };
    if (req.file) {
      payload.image_url = `/uploads/menu/${req.file.filename}`;
    }
    const row = await svc.updateMenu(req.params.id, payload);
    res.json(row);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message || "Server error" });
  }
}

async function remove(req, res) {
  try {
    const result = await svc.deleteMenu(req.params.id);
    res.json(result);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message || "Server error" });
  }
}

module.exports = {
  list,
  listPublic,
  getById,
  getByBarcode,
  create,
  update,
  remove,
};
