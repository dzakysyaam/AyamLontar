const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const useSSL = String(process.env.PGSSL || "").toLowerCase() === "true";

const pool = new Pool({
  host: process.env.PGHOST,
  port: parseInt(process.env.PGPORT || "5432", 10),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: String(process.env.PGPASSWORD ?? ""),
  ssl: useSSL ? { rejectUnauthorized: false } : undefined,
});

async function fixConstraint() {
  try {
    console.log("🔧 Checking for incorrect constraint on order_items...");

    const fixPath = path.join(__dirname, "fix_order_items_constraint.sql");
    const fixSQL = fs.readFileSync(fixPath, "utf8");
    
    await pool.query(fixSQL);
    
    console.log("✅ Constraint fix completed!");
    console.log("\nThe unique constraint on order_items.order_id has been removed.");
    console.log("You can now create orders with multiple different menu items.");
    
  } catch (error) {
    console.error("❌ Error fixing constraint:", error.message);
    console.error("\nFull error:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

fixConstraint();
