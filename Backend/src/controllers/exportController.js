const db = require("../config/db");

async function list(req, res) {
  try {
    const limit = Math.min(parseInt(req.query.limit || "50", 10), 200);
    const offset = Math.max(parseInt(req.query.offset || "0", 10), 0);

    const q = `
      SELECT e.id, e.order_id, e.file_name, e.created_at, o.order_number, o.total_amount
      FROM transaction_exports e
      LEFT JOIN orders o ON o.id = e.order_id
      ORDER BY e.created_at DESC
      LIMIT $1 OFFSET $2
    `;
    const r = await db.query(q, [limit, offset]);
    const rows = r.rows.map(x => ({
      ...x,
      url: `/exports/${x.file_name}`
    }));
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: e.message || "Server error" });
  }
}

module.exports = { list };
