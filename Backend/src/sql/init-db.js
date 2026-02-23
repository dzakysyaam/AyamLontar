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

async function initDatabase() {
  try {
    console.log("Connecting to database...");

    const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'payments'
      );
    `);

    const paymentsTableExists = tableCheck.rows[0].exists;

    if (paymentsTableExists) {
      console.log("⚠️  Payments table already exists. Running migration instead...");
      
      try {
        const migrationPath = path.join(__dirname, "migration_add_midtrans.sql");
        const migration = fs.readFileSync(migrationPath, "utf8");
        await pool.query(migration);
        console.log("✅ Migration completed!");
      } catch (migrationError) {
        console.error("❌ Migration error:", migrationError.message);
      }

      try {
        const fixPath = path.join(__dirname, "fix_order_items_constraint.sql");
        const fixSQL = fs.readFileSync(fixPath, "utf8");
        await pool.query(fixSQL);
        console.log("✅ Constraint fix checked!");
      } catch (fixError) {
        console.error("⚠️  Constraint fix error:", fixError.message);
      }

      console.log("\n✅ Database migration completed!");
      console.log("\nNext steps:");
      console.log("1. Make sure all required tables exist");
      console.log("2. Setup admin account at /setup if not already done");
      console.log("3. Login and start using the system");
    } else {
      console.log("Running full schema (fresh installation)...");
      const schemaPath = path.join(__dirname, "schema.sql");
      const schema = fs.readFileSync(schemaPath, "utf8");
      await pool.query(schema);
      console.log("✅ Database schema initialized successfully!");
      console.log("\nNext steps:");
      console.log("1. Setup admin account at /setup");
      console.log("2. Login and start using the system");
    }
  } catch (error) {
    console.error("❌ Error initializing database:", error.message);
    console.error("\nFull error:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

initDatabase();
