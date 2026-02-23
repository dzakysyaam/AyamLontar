const svc = require("../services/authService");

async function setup(req, res) {
  try {
    const out = await svc.setupAdmin(req.body || {});
    res.json(out);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message || "Server error" });
  }
}

async function login(req, res) {
  try {
    const out = await svc.login(req.body || {});
    res.json(out);
  } catch (e) {
    res.status(e.status || 500).json({ message: e.message || "Server error" });
  }
}

async function me(req, res) {
  try {
    res.json({ id: req.user.id, username: req.user.username, role: req.user.role });
  } catch (e) {
    res.status(500).json({ message: e.message || "Server error" });
  }
}

module.exports = { setup, login, me };
