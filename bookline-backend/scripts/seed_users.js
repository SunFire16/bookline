import db from "../src/config/db_mysql.js";
import bcrypt from "bcryptjs";

const seedUsers = async () => {
    console.log("🌱 Seeding Users...");

    const passwordHash = await bcrypt.hash("password123", 10);

    try {
        // 1. Create Superadmin
        const [adminResult] = await db.promise().query(
            `INSERT INTO users (full_name, email, password_hash, role) 
       VALUES (?, ?, ?, ?)`,
            ["Super Admin", "admin@bookline.com", passwordHash, "superadmin"]
        );
        console.log(`✅ Superadmin created: admin@bookline.com / password123 (ID: ${adminResult.insertId})`);

        // 2. Create Demo Owner
        const [ownerResult] = await db.promise().query(
            `INSERT INTO users (full_name, email, password_hash, role) 
       VALUES (?, ?, ?, ?)`,
            ["Demo Owner", "owner@bookline.com", passwordHash, "owner"]
        );
        const ownerId = ownerResult.insertId;
        console.log(`✅ Demo Owner created: owner@bookline.com / password123 (ID: ${ownerId})`);

        // 3. Create Demo Business for Owner
        const [busResult] = await db.promise().query(
            `INSERT INTO businesses (owner_user_id, name, slug, type, plan_id) 
       VALUES (?, ?, ?, ?, ?)`,
            [ownerId, "Demo Salon", "demo-salon", "salon", 1] // Assuming plan_id 1 exists (Free)
        );
        const busId = busResult.insertId;
        console.log(`✅ Demo Business created: Demo Salon (slug: demo-salon)`);

        // 4. Create Demo Service
        await db.promise().query(
            `INSERT INTO services (business_id, name, description, price, duration_min) 
       VALUES (?, ?, ?, ?, ?)`,
            [busId, "Men's Haircut", "Standard cut", 25.00, 30]
        );

        // 5. Create Demo Employee
        await db.promise().query(
            `INSERT INTO employees (business_id, name, specialty) 
       VALUES (?, ?, ?)`,
            [busId, "John Doe", "Barber"]
        );

        console.log("🎉 Seeding complete!");
        process.exit(0);
    } catch (error) {
        console.error("❌ Seeding failed:", error);
        process.exit(1);
    }
};

seedUsers();
