const db = require("../config/db");

async function listIngredients() {
  const r = await db.query(`
    SELECT id, name, quantity, unit, min_stock
    FROM ingredients
    ORDER BY name ASC
  `);
  return r.rows;
}

async function createIngredient({ name, quantity, unit, min_stock }) {
  if (!name || !unit) {
    const err = new Error("Nama dan satuan wajib diisi");
    err.status = 400;
    throw err;
  }

  const r = await db.query(
    `
    INSERT INTO ingredients (name, quantity, unit, min_stock)
    VALUES ($1, $2, $3, $4)
    RETURNING *
    `,
    [
      name.trim(),
      Number(quantity) || 0,
      unit,
      Number(min_stock) || 0
    ]
  );

  return r.rows[0];
}

async function updateIngredient(id, { name, quantity, unit, min_stock }) {
  const r = await db.query(
    `
    UPDATE ingredients
    SET name = $1,
        quantity = $2,
        unit = $3,
        min_stock = $4,
        updated_at = now()
    WHERE id = $5
    RETURNING *
    `,
    [
      name.trim(),
      Number(quantity),
      unit,
      Number(min_stock),
      id
    ]
  );

  if (!r.rowCount) {
    const err = new Error("Bahan tidak ditemukan");
    err.status = 404;
    throw err;
  }

  return r.rows[0];
}

async function deleteIngredient(id) {
  const r = await db.query(
    "DELETE FROM ingredients WHERE id = $1 RETURNING id",
    [id]
  );

  if (!r.rowCount) {
    const err = new Error("Bahan tidak ditemukan");
    err.status = 404;
    throw err;
  }

  return { message: "Bahan berhasil dihapus" };
}

module.exports = {
  listIngredients,
  createIngredient,
  updateIngredient,
  deleteIngredient
};
