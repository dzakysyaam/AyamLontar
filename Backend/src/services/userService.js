const db = require("../config/db");
const bcrypt = require("bcryptjs");

async function listStaff() {
  const r = await db.query(`
    SELECT
      u.id,
      u.username,
      u.role,
      u.is_active,
      e.name AS employee_name
    FROM users u
    LEFT JOIN employees e ON e.id = u.employee_id
    ORDER BY u.created_at DESC
  `);

  return r.rows;
}

async function createStaff(data) {
  const { employee_id, password, role, is_active } = data;

  if (!employee_id || !password) {
    const err = new Error("Karyawan dan password wajib diisi");
    err.status = 400;
    throw err;
  }

  if (password.length < 8) {
    const err = new Error("Password minimal 8 karakter");
    err.status = 400;
    throw err;
  }

  const emp = await db.query(
    `SELECT name FROM employees WHERE id=$1`,
    [employee_id]
  );

  if (!emp.rowCount) {
    const err = new Error("Karyawan tidak ditemukan");
    err.status = 404;
    throw err;
  }

  const employeeName = emp.rows[0].name.trim();

  const username = employeeName
    .toLowerCase()
    .replace(/\s+/g, "_");

  const exists = await db.query(
    `SELECT 1 FROM users WHERE employee_id=$1`,
    [employee_id]
  );
  if (exists.rowCount) {
    const err = new Error("Karyawan ini sudah memiliki akun");
    err.status = 400;
    throw err;
  }

  const hash = await bcrypt.hash(password, 10);

  const r = await db.query(
    `
    INSERT INTO users
      (username, password_hash, role, is_active, employee_id)
    VALUES
      ($1,$2,$3,$4,$5)
    RETURNING id, username, role, is_active
    `,
    [
      username,
      hash,
      role || "staff",
      is_active ?? true,
      employee_id
    ]
  );

  return r.rows[0];
}

async function updateStaff(id, data) {
  const { role, is_active } = data;

  const r = await db.query(
    `
    UPDATE users SET
      role=$1,
      is_active=$2,
      updated_at=now()
    WHERE id=$3
    RETURNING id, username, role, is_active
    `,
    [role, is_active, id]
  );

  if (!r.rowCount) {
    const err = new Error("Staff tidak ditemukan");
    err.status = 404;
    throw err;
  }

  return r.rows[0];
}

async function deleteStaff(id) {
  const r = await db.query(
    `DELETE FROM users WHERE id=$1`,
    [id]
  );

  if (!r.rowCount) {
    const err = new Error("Staff tidak ditemukan");
    err.status = 404;
    throw err;
  }

  return { message: "Staff dihapus" };
}

module.exports = {
  listStaff,
  createStaff,
  updateStaff,
  deleteStaff
};
