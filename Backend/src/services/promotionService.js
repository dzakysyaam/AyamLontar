const db = require("../config/db");

async function listPromotions() {
  await db.query(`
    UPDATE promotions
    SET is_active = false
    WHERE is_active = true
      AND end_date < now()
  `)

  const r = await db.query(`
    SELECT
      p.*,
      m.name  AS menu_name,
      m.price AS menu_price
    FROM promotions p
    JOIN menu_items m ON m.id = p.menu_id
    ORDER BY p.created_at DESC
  `)

  return r.rows
}

async function createPromotion(data) {
  const {
    menu_id,
    discount_type,
    discount_value,
    start_date,
    end_date,
    is_active
  } = data;

  if (!menu_id || !discount_type) {
    const err = new Error("Menu dan tipe diskon wajib diisi");
    err.status = 400;
    throw err;
  }

  const dup = await db.query(
    `SELECT 1 FROM promotions WHERE menu_id=$1 AND is_active=true`,
    [menu_id]
  );
  if (dup.rowCount) {
    const err = new Error("Menu ini sudah memiliki promo aktif");
    err.status = 400;
    throw err;
  }

  const menu = await db.query(
    `SELECT name FROM menu_items WHERE id=$1`,
    [menu_id]
  );

  if (!menu.rowCount) {
    const err = new Error("Menu tidak ditemukan");
    err.status = 404;
    throw err;
  }

  const promoName =
    discount_type === "percentage"
      ? `Diskon ${discount_value}% - ${menu.rows[0].name}`
      : `Diskon Rp ${discount_value} - ${menu.rows[0].name}`;

  const r = await db.query(
    `
    INSERT INTO promotions
      (menu_id, name, discount_type, discount_value, start_date, end_date, is_active)
    VALUES
      ($1,$2,$3,$4,$5,$6,$7)
    RETURNING *
    `,
    [
      menu_id,
      promoName,
      discount_type,
      Number(discount_value) || 0,
      start_date,
      end_date,
      is_active ?? true
    ]
  );

  return r.rows[0];
}
async function updatePromotion(id, data) {
  const {
    discount_type,
    discount_value,
    start_date,
    end_date,
    is_active
  } = data;

  const r = await db.query(
    `
    UPDATE promotions SET
      discount_type=$1,
      discount_value=$2,
      start_date=$3,
      end_date=$4,
      is_active=$5,
      updated_at=now()
    WHERE id=$6
    RETURNING *
    `,
    [
      discount_type,
      Number(discount_value) || 0,
      start_date,
      end_date,
      is_active ?? true,
      id
    ]
  );

  if (!r.rowCount) {
    const err = new Error("Promosi tidak ditemukan");
    err.status = 404;
    throw err;
  }

  return r.rows[0];
}

async function deletePromotion(id) {
  const r = await db.query(
    `DELETE FROM promotions WHERE id=$1`,
    [id]
  );

  if (!r.rowCount) {
    const err = new Error("Promosi tidak ditemukan");
    err.status = 404;
    throw err;
  }

  return { message: "Promosi dihapus" };
}

async function listActivePromotionsPublic() {
  const r = await db.query(`
    SELECT
      id,
      menu_id,
      discount_type,
      discount_value,
      start_date,
      end_date
    FROM promotions
    WHERE is_active = true
      AND start_date <= now()
      AND end_date >= now()
  `);

  return r.rows;
}

module.exports = {
  listPromotions,
  createPromotion,
  updatePromotion,
  deletePromotion,
  listActivePromotionsPublic,
};
