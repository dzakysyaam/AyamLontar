const { verifyToken } = require("../utils/jwt");

function authRequired(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

function adminOnly(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Forbidden (admin only)" });
  }
  next();
}

function managerOnly(req, res, next) {
  if (!["admin", "supervisor"].includes(req.user?.role)) {
    return res.status(403).json({ message: "Forbidden (manager only)" });
  }
  next();
}

module.exports = { authRequired, adminOnly, managerOnly };
