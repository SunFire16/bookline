import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { q } from "../../utils/db.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";
const JWT_EXPIRES = "7d";

// data viene del zod de registerSchema (full_name, email, password, role?)
export async function register({ full_name, email, password, role }) {
    // ¿ya existe el correo?
    const existing = await q("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
        const err = new Error("El correo ya está registrado");
        err.statusCode = 400;
        throw err;
    }

    const hash = await bcrypt.hash(password, 10);
    const userRole = role || "owner"; // o "client", según tu lógica

    // is_active = 1 por defecto
    const result = await q(
        `INSERT INTO users (email, password_hash, full_name, role, is_active)
     VALUES (?,?,?,?,1)`,
        [email, hash, full_name, userRole]
    );

    const [user] = await q(
        "SELECT id, email, full_name, phone, avatar_url, role, is_active, created_at, updated_at FROM users WHERE id = ?",
        [result.insertId]
    );

    return user; // el controller lo envía como { success:true, data:user }
}

export async function login(email, password) {
    const rows = await q(
        "SELECT * FROM users WHERE email = ?",
        [email]
    );
    if (rows.length === 0) {
        const err = new Error("Credenciales inválidas");
        err.statusCode = 401;
        throw err;
    }

    const user = rows[0];

    if (user.is_active === 0) {
        const err = new Error("La cuenta está inactiva");
        err.statusCode = 403;
        throw err;
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
        const err = new Error("Credenciales inválidas");
        err.statusCode = 401;
        throw err;
    }

    const payload = { id: user.id, role: user.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES });

    const safeUser = {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        phone: user.phone,
        avatar_url: user.avatar_url,
        role: user.role,
        is_active: user.is_active,
    };

    // el controller hace: res.json({ success:true, data: { token, user } })
    return { token, user: safeUser };
}
