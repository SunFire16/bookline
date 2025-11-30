import db from "../config/db_mysql.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["owner", "client"]).optional().default("client")
});

export const register = (req, res) => {
  const parse = registerSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ success: false, error: parse.error.flatten() });

  const { name, email, password, role } = parse.data;
  const hash = bcrypt.hashSync(password, 10);

  const sql = "INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)";
  db.query(sql, [name, email, hash, role], (err, result) => {
    if (err) return res.status(400).json({ success: false, error: err.message });
    const user = { id: result.insertId, name, email, role };
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: process.env.TOKEN_EXPIRES_IN });
    const refresh = jwt.sign({ id: user.id }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: process.env.REFRESH_EXPIRES_IN });
    res.status(201).json({ success: true, data: { user, token, refresh } });
  });
};

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const login = (req, res) => {
  const parse = loginSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ success: false, error: parse.error.flatten() });

  const { email, password } = parse.data;
  db.query("SELECT * FROM users WHERE email=?", [email], (err, rows) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    const user = rows[0];
    if (!user || !bcrypt.compareSync(password, user.password_hash))
      return res.status(401).json({ success: false, error: "Credenciales inválidas" });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: process.env.TOKEN_EXPIRES_IN });
    const refresh = jwt.sign({ id: user.id }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: process.env.REFRESH_EXPIRES_IN });
    res.json({ success: true, data: { user: { id: user.id, name: user.name, email: user.email, role: user.role }, token, refresh } });
  });
};
