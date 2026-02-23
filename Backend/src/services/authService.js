const db = require("../config/db");
const { hashPassword, comparePassword } = require("../utils/password");
const { signToken } = require("../utils/jwt");

async function adminExists() {
  const r = await db.query("SELECT id FROM users WHERE role='admin' LIMIT 1");
  return r.rowCount > 0;
}

async function setupAdmin({ setupKey, username, password }) {
  if (!setupKey || !username || !password) {
    const err = new Error("setupKey, username, password wajib");
    err.status = 400;
    throw err;
  }
  if (setupKey !== process.env.SETUP_KEY) {
    const err = new Error("Setup key salah");
    err.status = 401;
    throw err;
  }

  const u = String(username).trim().toLowerCase();
  if (password.length < 6) {
    const err = new Error("Password minimal 6 karakter");
    err.status = 400;
    throw err;
  }

  const hash = await hashPassword(password);
  await db.query(
    "INSERT INTO users(username, password_hash, role) VALUES($1,$2,'admin')",
    [u, hash]
  );

  return { message: "Admin dibuat. Silakan login." };
}

async function login({ identifier, password }) {
  if (!identifier || !password) {
    const err = new Error("identifier & password wajib");
    err.status = 400;
    throw err;
  }

  const u = String(identifier).trim().toLowerCase();

  const r = await db.query(
    "SELECT id, username, password_hash, role FROM users WHERE username=$1",
    [u]
  );
  if (r.rowCount === 0) {
    const err = new Error("Username/password salah");
    err.status = 401;
    throw err;
  }

  const user = r.rows[0];
  const ok = await comparePassword(password, user.password_hash);
  if (!ok) {
    const err = new Error("Username/password salah");
    err.status = 401;
    throw err;
  }

  const token = signToken({ id: user.id, username: user.username, role: user.role });
  return { token, user: { id: user.id, username: user.username, role: user.role } };
}

module.exports = { setupAdmin, login };
