import "dotenv/config";
import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initDb() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    multipleStatements: true,
  });

  console.log("✅ Connected to MySQL");

  const schemaPath = path.join(__dirname, "../db/schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");

  console.log("🚀 Applying schema...");
  try {
    await connection.query(schemaSql);
    console.log("✅ Schema applied successfully!");
  } catch (err) {
    console.error("❌ Error applying schema:", err);
  } finally {
    await connection.end();
  }
}

initDb();
