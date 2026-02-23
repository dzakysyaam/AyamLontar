const db = require("../config/db");

exports.getCurrentShift = async (req, res) => {
  const r = await db.query(
    `SELECT * FROM cash_shifts
     WHERE user_id=$1 AND status='open'
     ORDER BY opened_at DESC LIMIT 1`,
    [req.user.id]
  );
  res.json(r.rows[0] || null);
};

exports.openShift = async (req, res) => {
  const { opening_cash } = req.body;

  const exists = await db.query(
    `SELECT 1 FROM cash_shifts WHERE user_id=$1 AND status='open'`,
    [req.user.id]
  );
  if (exists.rowCount) {
    return res.status(400).json({ message: "Shift masih terbuka" });
  }

  const r = await db.query(
    `INSERT INTO cash_shifts (user_id, opening_cash)
     VALUES ($1,$2) RETURNING *`,
    [req.user.id, opening_cash]
  );
  res.json(r.rows[0]);
};

exports.closeShift = async (req, res) => {
  const { closing_cash } = req.body;

  const shift = await db.query(
    `SELECT * FROM cash_shifts
     WHERE user_id=$1 AND status='open'
     ORDER BY opened_at DESC LIMIT 1`,
    [req.user.id]
  );
  if (!shift.rowCount) {
    return res.status(400).json({ message: "Tidak ada shift aktif" });
  }

  const expected_cash = shift.rows[0].expected_cash || 0;
  const variance = closing_cash - expected_cash;

  const r = await db.query(
    `UPDATE cash_shifts SET
      closed_at=now(),
      closing_cash=$1,
      variance=$2,
      status='closed'
     WHERE id=$3 RETURNING *`,
    [closing_cash, variance, shift.rows[0].id]
  );

  res.json(r.rows[0]);
};
