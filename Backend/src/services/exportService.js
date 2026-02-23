const path = require("path");
const fs = require("fs");
const ExcelJS = require("exceljs");
const db = require("../config/db");

const EXPORT_DIR = path.join(__dirname, "../../exports");

function ensureDir() {
  if (!fs.existsSync(EXPORT_DIR)) fs.mkdirSync(EXPORT_DIR, { recursive: true });
}

async function generateOrderExcel(orderId) {
  ensureDir();

  const orderRes = await db.query(
    `SELECT o.id, o.order_number, o.total_amount, o.status, o.created_at,
            u.username, u.full_name
     FROM orders o
     LEFT JOIN users u ON u.id=o.user_id
     WHERE o.id=$1`,
    [orderId]
  );
  if (!orderRes.rowCount) return null;
  const order = orderRes.rows[0];

  const itemsRes = await db.query(
    `SELECT oi.quantity, oi.price, oi.subtotal, m.name AS menu_name
     FROM order_items oi
     LEFT JOIN menu_items m ON m.id = oi.menu_item_id
     WHERE oi.order_id=$1
     ORDER BY m.name ASC`,
    [orderId]
  );

  const payRes = await db.query(
    `SELECT payment_method, amount, change_amount, status, created_at
     FROM payments
     WHERE order_id=$1
     ORDER BY created_at DESC
     LIMIT 1`,
    [orderId]
  );
  const payment = payRes.rowCount ? payRes.rows[0] : null;

  const wb = new ExcelJS.Workbook();
  wb.creator = "AyamLoncat POS";
  wb.created = new Date();

  const ws = wb.addWorksheet("Invoice");

  ws.columns = [
    { header: "Field", key: "field", width: 22 },
    { header: "Value", key: "value", width: 40 }
  ];

  ws.addRow({ field: "Order Number", value: order.order_number });
  ws.addRow({ field: "Tanggal", value: new Date(order.created_at).toLocaleString("id-ID") });
  ws.addRow({ field: "Kasir", value: order.full_name || order.username || "-" });
  ws.addRow({ field: "Status", value: order.status });
  ws.addRow({ field: "Metode Bayar", value: payment ? payment.payment_method : "-" });
  ws.addRow({ field: "Total", value: order.total_amount });

  ws.addRow({});
  ws.addRow({ field: "Items", value: "" });

  const startRow = ws.rowCount + 1;

  ws.addRow(["Nama Menu", "Qty", "Harga", "Subtotal"]);
  ws.getRow(ws.rowCount).font = { bold: true };

  for (const it of itemsRes.rows) {
    ws.addRow([it.menu_name || "-", it.quantity, it.price, it.subtotal]);
  }

  ws.getColumn(2).numFmt = "#,##0";
  ws.getColumn(3).numFmt = "#,##0";
  ws.getColumn(4).numFmt = "#,##0";

  const fileName = `invoice_${order.order_number.replace(/[^a-zA-Z0-9-_]/g, "_")}.xlsx`;
  const filePath = path.join(EXPORT_DIR, fileName);

  await wb.xlsx.writeFile(filePath);

  await db.query(
    `INSERT INTO transaction_exports(order_id, file_name)
     VALUES($1, $2)
     ON CONFLICT (order_id) DO UPDATE SET file_name=EXCLUDED.file_name`,
    [orderId, fileName]
  ).catch(async () => {
    try {
      await db.query(`INSERT INTO transaction_exports(order_id, file_name) VALUES($1,$2)`, [orderId, fileName]);
    } catch (e) {}
  });

  return { file_name: fileName, url: `/exports/${fileName}` };
}

async function getExportByOrder(orderId) {
  const res = await db.query(
    `SELECT * FROM transaction_exports WHERE order_id=$1 ORDER BY created_at DESC LIMIT 1`,
    [orderId]
  );
  return res.rowCount ? res.rows[0] : null;
}

module.exports = { generateOrderExcel, getExportByOrder, EXPORT_DIR };
