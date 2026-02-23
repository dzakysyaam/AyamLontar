const db = require("../config/db");

exports.getCurrentShift = async (req, res) => {
  const { rows } = await db.query(
    `SELECT * FROM cash_shifts 
     WHERE user_id=$1 AND status='open'
     ORDER BY opened_at DESC
     LIMIT 1`,
    [req.user.id]
  );

  res.json({ shift: rows[0] || null });
};

exports.openShift = async (req, res) => {
  const { opening_cash = 0 } = req.body;

  const check = await db.query(
    "SELECT 1 FROM cash_shifts WHERE user_id=$1 AND status='open'",
    [req.user.id]
  );
  if (check.rowCount) {
    return res.status(400).json({ message: "Shift masih terbuka" });
  }

  const { rows } = await db.query(
    `INSERT INTO cash_shifts (user_id, opening_cash)
     VALUES ($1,$2)
     RETURNING *`,
    [req.user.id, opening_cash]
  );

  res.json({ shift: rows[0] });
};

exports.closeShift = async (req, res) => {
  const { closing_cash = 0 } = req.body;

  const { rows } = await db.query(
    `SELECT * FROM cash_shifts 
     WHERE user_id=$1 AND status='open'
     LIMIT 1`,
    [req.user.id]
  );

  if (!rows.length) {
    return res.status(400).json({ message: "Tidak ada shift aktif" });
  }

  const shift = rows[0];

  const totalCash = await db.query(
    `SELECT COALESCE(SUM(total_amount),0) AS total
     FROM orders
     WHERE payment_method='cash'
     AND created_at BETWEEN $1 AND now()`,
    [shift.opened_at]
  );

  const expected = shift.opening_cash + Number(totalCash.rows[0].total);
  const variance = closing_cash - expected;

  const updated = await db.query(
    `UPDATE cash_shifts
     SET closed_at=now(),
         closing_cash=$1,
         expected_cash=$2,
         variance=$3,
         status='closed'
     WHERE id=$4
     RETURNING *`,
    [closing_cash, expected, variance, shift.id]
  );

  res.json({ shift: updated.rows[0] });
};
