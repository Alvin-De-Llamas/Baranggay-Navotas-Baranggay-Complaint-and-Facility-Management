import mysql from "mysql2/promise";
import { env } from "./env.js";

// One shared connection pool for the whole app.
// dateStrings: DATE/TIME columns come back as plain text ("2026-10-05", "18:00:00") instead of Date objects.
const pool = mysql.createPool({
  ...env.db,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  charset: "utf8mb4",
});

// query("SELECT * FROM users WHERE id = ?", [id])  ->  rows  (or the insert/update result)
// Always pass values as the 2nd argument, never join them into the SQL text (that is what stops SQL injection).
export const query = async (sql, params = []) => (await pool.query(sql, params))[0];

export default pool;
