const db = require("../config/db");

async function listByPeriod(startDate, endDate, employeeId) {
  let sql = `
    SELECT
      a.id,
      a.employee_id,
      a.check_in,
      a.check_out,
      e.name AS employee_name,
      e.role
    FROM attendance a
    JOIN employees e ON e.id = a.employee_id
    WHERE DATE(a.check_in)
      BETWEEN $1 AND $2
  `;

  const params = [startDate, endDate];

  if (employeeId) {
    sql += " AND a.employee_id = $3";
    params.push(employeeId);
  }

  sql += " ORDER BY a.check_in DESC";

  const r = await db.query(sql, params);
  return r.rows;
}


async function checkIn(employeeId) {
  const today = new Date().toISOString().split("T")[0];

  const exists = await db.query(
    `
    SELECT id
    FROM attendance
    WHERE employee_id = $1
      AND DATE(check_in) = $2
    LIMIT 1
    `,
    [employeeId, today]
  );

  if (exists.rowCount > 0) {
    const err = new Error("Karyawan sudah check-in hari ini");
    err.status = 400;
    throw err;
  }

  const r = await db.query(
    `
    INSERT INTO attendance (employee_id, check_in)
    VALUES ($1, NOW())
    RETURNING *
    `,
    [employeeId]
  );

  return r.rows[0];
}


async function checkOut(id) {
  const r = await db.query(
    `
    UPDATE attendance
    SET check_out = now()
    WHERE id = $1
    RETURNING *
    `,
    [id]
  );

  if (!r.rowCount) throw new Error("Data tidak ditemukan");
  return r.rows[0];
}

module.exports = { listByPeriod, checkIn, checkOut };
