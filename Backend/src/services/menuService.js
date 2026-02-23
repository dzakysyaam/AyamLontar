const db = require("../config/db");

async function listMenu() {
  const r = await db.query(`
    SELECT m.id, m.name, m.price, m.stock, m.sku, m.barcode, m.is_active,
           m.description, m.image_url,
           c.name AS category_name, m.category_id
    FROM menu_items m
    LEFT JOIN categories c ON c.id = m.category_id
    ORDER BY m.created_at DESC
  `);
  return r.rows;
}


async function getMenuByBarcode(code) {
  const c = String(code || "").trim();
  if (!c) return null;
  const r = await db.query(
    `SELECT m.id, m.name, m.price, m.stock, m.sku, m.barcode, m.is_active,
            c.name AS category_name, m.category_id, m.description, m.image_url
     FROM menu_items m
     LEFT JOIN categories c ON c.id = m.category_id
     WHERE m.barcode = $1`,
    [c]
  );
  return r.rowCount ? r.rows[0] : null;
}

async function createMenu({ name, price, stock, category_id, description, sku, barcode, image_url }) {
  const n = String(name || "").trim();
  if (!n) {
    const err = new Error("Nama menu wajib");
    err.status = 400;
    throw err;
  }

  const p = parseInt(price || 0, 10);
  const s = parseInt(stock || 0, 10);

  const r = await db.query(
    `INSERT INTO menu_items(name, price, stock, sku, barcode, category_id, description, image_url)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING id, name, price, stock, sku, barcode, category_id, description, image_url, is_active, created_at`,
    [n, p, s, sku || null, barcode || null, category_id || null, description || null, image_url || null]
  );
  return r.rows[0];
}

async function updateMenu(id, { name, price, stock, category_id, description, is_active, sku, barcode, image_url }) {
  const updates = [];
  const params = [];
  let paramIndex = 1;

  if (name !== undefined) {
    updates.push(`name = $${paramIndex}`);
    params.push(String(name).trim());
    paramIndex++;
  }

  if (price !== undefined) {
    updates.push(`price = $${paramIndex}`);
    params.push(parseInt(price, 10));
    paramIndex++;
  }

  if (stock !== undefined) {
    updates.push(`stock = $${paramIndex}`);
    params.push(parseInt(stock, 10));
    paramIndex++;
  }


if (sku !== undefined) {
  updates.push(`sku = $${paramIndex}`);
  params.push(sku || null);
  paramIndex++;
}

if (barcode !== undefined) {
  updates.push(`barcode = $${paramIndex}`);
  params.push(barcode || null);
  paramIndex++;
}

if (image_url !== undefined) {
  updates.push(`image_url = $${paramIndex}`);
  params.push(image_url || null);
  paramIndex++;
}

  if (category_id !== undefined) {
    updates.push(`category_id = $${paramIndex}`);
    params.push(category_id || null);
    paramIndex++;
  }

  if (description !== undefined) {
    updates.push(`description = $${paramIndex}`);
    params.push(description || null);
    paramIndex++;
  }

  if (is_active !== undefined) {
    updates.push(`is_active = $${paramIndex}`);
    params.push(Boolean(is_active));
    paramIndex++;
  }

  if (updates.length === 0) {
    const err = new Error("Tidak ada data untuk diupdate");
    err.status = 400;
    throw err;
  }

  updates.push(`updated_at = now()`);
  params.push(id);

  const r = await db.query(
    `UPDATE menu_items SET ${updates.join(", ")} WHERE id = $${paramIndex}
     RETURNING id, name, price, stock, category_id, description, is_active, created_at, updated_at`,
    params
  );

  if (r.rowCount === 0) {
    const err = new Error("Menu tidak ditemukan");
    err.status = 404;
    throw err;
  }

  return r.rows[0];
}

async function deleteMenu(id) {
  const r = await db.query("DELETE FROM menu_items WHERE id = $1 RETURNING id", [id]);
  if (r.rowCount === 0) {
    const err = new Error("Menu tidak ditemukan");
    err.status = 404;
    throw err;
  }
  return { message: "Menu berhasil dihapus" };
}

async function getMenuById(id) {
  const r = await db.query(
    `SELECT m.*, c.name AS category_name
     FROM menu_items m
     LEFT JOIN categories c ON c.id = m.category_id
     WHERE m.id = $1`,
    [id]
  );
  if (r.rowCount === 0) return null;
  return r.rows[0];
}

module.exports = { listMenu, createMenu, updateMenu, deleteMenu, getMenuById };
