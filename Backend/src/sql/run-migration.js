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

async function runMigration() {
  try {
    console.log("Connecting to database...");

    const migrationPath = path.join(__dirname, "migration_add_midtrans.sql");
    const migration = fs.readFileSync(migrationPath, "utf8");

    console.log("Running migration to add Midtrans columns...");
    await pool.query(migration);

    console.log("✅ Migration completed successfully!");
  } catch (error) {
    console.error("❌ Error running migration:", error.message);
    if (error.message.includes("does not exist")) {
      console.log("\nNote: Some columns may already exist or table structure differs.");
      console.log("This is usually safe to ignore if the columns were already added.");
    }
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runMigration();
