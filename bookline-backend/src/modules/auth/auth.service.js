import db from "../../config/db_mysql.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (userData) => {
    const { full_name, email, password, role = "client" } = userData;

    // Check if user exists
    const [existing] = await db.promise().query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
        throw new Error("User already exists");
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const [result] = await db.promise().query(
        "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)",
        [full_name, email, password_hash, role]
    );

    return { id: result.insertId, full_name, email, role };
};

export const login = async (email, password) => {
    const [users] = await db.promise().query("SELECT * FROM users WHERE email = ?", [email]);
    if (users.length === 0) {
        throw new Error("Invalid credentials");
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
        throw new Error("Invalid credentials");
    }

    const token = jwt.sign(
        { id: user.id, role: user.role, email: user.email },
        process.env.JWT_SECRET || "secret",
        { expiresIn: "1d" }
    );

    return {
        user: {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            role: user.role,
            avatar_url: user.avatar_url,
        },
        token,
    };
};
