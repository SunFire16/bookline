import db from "../src/config/db_mysql.js";
import bcrypt from "bcryptjs";

const checkUser = async () => {
    try {
        const [users] = await db.promise().query("SELECT * FROM users WHERE email = ?", ["admin@bookline.com"]);
        if (users.length === 0) {
            console.log("❌ User not found");
        } else {
            const user = users[0];
            console.log("✅ User found:", user.email, user.role);
            console.log("   Hash:", user.password_hash);

            const isMatch = await bcrypt.compare("password123", user.password_hash);
            console.log("   Password Match:", isMatch);
        }
        process.exit(0);
    } catch (error) {
        console.error("❌ Error:", error);
        process.exit(1);
    }
};

checkUser();
