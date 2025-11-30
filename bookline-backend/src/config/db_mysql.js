import "dotenv/config";
import mysql from "mysql2";

const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306
});

connection.connect((err) => {
  if (err) console.error("❌ Error al conectar MySQL:", err.message);
  else console.log("✅ Conexión exitosa a MySQL (Bookline)");
});

export default connection;
