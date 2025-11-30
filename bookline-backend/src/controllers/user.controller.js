import db from "../config/db_mysql.js";

export const ping = async (req, res) => {
  return res.json({ ok: true, message: "Usuarios (Bookline) funcionando 🚀" });
};

export const createUser = (req, res) => {
  const { nombre, correo } = req.body;
  if (!nombre || !correo) return res.status(400).json({ error: "nombre y correo son requeridos" });
  const sql = "INSERT INTO usuarios (nombre, correo) VALUES (?, ?)";
  db.query(sql, [nombre, correo], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: result.insertId, nombre, correo });
  });
};
