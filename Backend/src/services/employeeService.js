const db = require("../config/db");

async function listEmployees() {
  const r = await db.query(`
    SELECT
      id,
      employee_id,
      name,
      role,
      phone,
      is_active,
      created_at
    FROM employees
    ORDER BY name ASC
  `);
  return r.rows;
}

async function createEmployee(data) {
  const { employee_id, name, role, phone, is_active } = data;

  if (!name || !role) {
    const err = new Error("Nama dan jabatan wajib diisi");
    err.status = 400;
    throw err;
  }

  const finalEmployeeId =
    employee_id && employee_id.trim()
      ? employee_id.trim()
      : await generateEmployeeId();

  const r = await db.query(
    `
    INSERT INTO employees
      (employee_id, name, role, phone, is_active)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING
      id,
      employee_id,
      name,
      role,
      phone,
      is_active
    `,
    [
      finalEmployeeId,
      name.trim(),
      role,
      phone || null,
      is_active ?? true
    ]
  );

  return r.rows[0];
}

async function updateEmployee(id, data) {
  const { name, role, phone, is_active } = data;

  const r = await db.query(
    `
    UPDATE employees
    SET
      name = $1,
      role = $2,
      phone = $3,
      is_active = $4
    WHERE id = $5
    RETURNING
      id,
      employee_id,
      name,
      role,
      phone,
      is_active
    `,
    [
      name.trim(),
      role,
      phone || null,
      is_active ?? true,
      id
    ]
  );

  if (!r.rowCount) {
    const err = new Error("Karyawan tidak ditemukan");
    err.status = 404;
    throw err;
  }

  return r.rows[0];
}

async function deleteEmployee(id) {
  const r = await db.query(
    `DELETE FROM employees WHERE id = $1`,
    [id]
  );

  if (!r.rowCount) {
    const err = new Error("Karyawan tidak ditemukan");
    err.status = 404;
    throw err;
  }

  return { message: "Karyawan dihapus" };
}

async function generateEmployeeId() {
  const r = await db.query(`
    SELECT COUNT(*)::int AS total FROM employees
  `);

  const num = r.rows[0].total + 1;
  return `ALCI${String(num).padStart(3, "0")}`;
}

module.exports = {
  listEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee
};
