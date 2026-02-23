const { Pool } = require("pg");

const useSSL = String(process.env.PGSSL || "").toLowerCase() === "true";

const pool = new Pool({
  host: process.env.PGHOST,
  port: parseInt(process.env.PGPORT || "5432", 10),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: String(process.env.PGPASSWORD ?? ""),
  ssl: useSSL ? { rejectUnauthorized: false } : undefined,
});

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
};
