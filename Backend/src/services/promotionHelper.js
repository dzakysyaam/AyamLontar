const db = require("../config/db");

async function getFinalMenuPrice(menuId, basePrice) {
  const promoRes = await db.query(
    `
    SELECT discount_type, discount_value
    FROM promotions
    WHERE
      menu_id = $1
      AND is_active = true
      AND start_date <= now()
      AND end_date >= now()
    LIMIT 1
    `,
    [menuId]
  );

  if (!promoRes.rowCount) {
    return {
      finalPrice: basePrice,
      promo: null,
    };
  }

  const promo = promoRes.rows[0];
  let finalPrice = basePrice;

  if (promo.discount_type === "percentage") {
    finalPrice = basePrice - (basePrice * promo.discount_value) / 100;
  }

  if (promo.discount_type === "fixed") {
    finalPrice = basePrice - promo.discount_value;
  }

  return {
    finalPrice: Math.max(finalPrice, 0),
    promo,
  };
}

module.exports = { getFinalMenuPrice };
