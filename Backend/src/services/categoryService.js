const db = require("../config/db");

async function listCategories() {
  const r = await db.query(`
    SELECT 
      id,
      name,
      is_active,
      description,
      created_at,
      updated_at
    FROM categories
    ORDER BY name ASC
  `);
  return r.rows;
}

async function createCategory({ name, is_active, description }) {
  const n = String(name || "").trim();
  if (!n) {
    const err = new Error("Nama kategori wajib");
    err.status = 400;
    throw err;
  }

  try {
    const r = await db.query(
      `
      INSERT INTO categories (name, is_active, description)
      VALUES ($1, $2, $3)
      RETURNING id, name, is_active, description, created_at
      `,
      [
        n,
        is_active ?? true, 
        description || null
      ]
    );
    return r.rows[0];
  } catch {
    const err = new Error("Kategori sudah ada / invalid");
    err.status = 400;
    throw err;
  }
}

async function updateCategory(id, { name, is_active, description }) {
  const updates = [];
  const params = [];
  let idx = 1;

  if (name !== undefined) {
    updates.push(`name = $${idx}`);
    params.push(String(name).trim());
    idx++;
  }

  if (is_active !== undefined) {
    updates.push(`is_active = $${idx}`);
    params.push(Boolean(is_active));
    idx++;
  }

  if (description !== undefined) {
    updates.push(`description = $${idx}`);
    params.push(description || null);
    idx++;
  }

  if (!updates.length) {
    const err = new Error("Tidak ada data untuk diupdate");
    err.status = 400;
    throw err;
  }

  updates.push(`updated_at = now()`);

  params.push(id);

  const r = await db.query(
    `
    UPDATE categories
    SET ${updates.join(", ")}
    WHERE id = $${idx}
    RETURNING id, name, is_active, description, created_at, updated_at
    `,
    params
  );

  if (r.rowCount === 0) {
    const err = new Error("Kategori tidak ditemukan");
    err.status = 404;
    throw err;
  }

  return r.rows[0];
}

async function deleteCategory(id) {
  const r = await db.query(
    "DELETE FROM categories WHERE id = $1 RETURNING id",
    [id]
  );

  if (r.rowCount === 0) {
    const err = new Error("Kategori tidak ditemukan");
    err.status = 404;
    throw err;
  }

  return { message: "Kategori berhasil dihapus" };
}

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
