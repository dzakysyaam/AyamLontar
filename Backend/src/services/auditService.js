const db = require("../config/db");

async function log({ user_id, action, entity = null, entity_id = null, metadata = {} }) {
  try {
    await db.query(
      `INSERT INTO audit_logs(user_id, action, entity, entity_id, metadata)
       VALUES($1, $2, $3, $4, $5::jsonb)`,
      [user_id || null, action, entity, entity_id, JSON.stringify(metadata || {})]
    );
  } catch (e) {
    console.warn("audit log failed:", e.message);
  }
}

module.exports = { log };
