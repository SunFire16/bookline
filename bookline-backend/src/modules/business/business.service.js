import db from "../../config/db_mysql.js";

export const createBusiness = async (ownerUserId, data) => {
    const { name, type, slug, phone, address } = data;

    // Check if slug exists
    const [existing] = await db.promise().query("SELECT id FROM businesses WHERE slug = ?", [slug]);
    if (existing.length > 0) {
        throw new Error("Business URL (slug) already taken");
    }

    // Create business
    const [result] = await db.promise().query(
        "INSERT INTO businesses (owner_user_id, name, slug, type, phone, address) VALUES (?, ?, ?, ?, ?, ?)",
        [ownerUserId, name, slug, type, phone, address]
    );

    const businessId = result.insertId;

    // Assign default plan (Free)
    const [plans] = await db.promise().query("SELECT id FROM plans WHERE slug = 'free'");
    if (plans.length > 0) {
        await db.promise().query("UPDATE businesses SET plan_id = ? WHERE id = ?", [plans[0].id, businessId]);

        // Create subscription record
        await db.promise().query(
            "INSERT INTO subscriptions (business_id, plan_id, starts_at, price, billing_cycle) VALUES (?, ?, NOW(), 0, 'monthly')",
            [businessId, plans[0].id]
        );
    }

    return { id: businessId, ...data };
};

export const getMyBusinesses = async (userId) => {
    const [businesses] = await db.promise().query("SELECT * FROM businesses WHERE owner_user_id = ?", [userId]);
    return businesses;
};

export const getBusinessBySlug = async (slug) => {
    const [businesses] = await db.promise().query("SELECT * FROM businesses WHERE slug = ?", [slug]);
    if (businesses.length === 0) return null;
    return businesses[0];
};

export const updateBusiness = async (businessId, userId, data) => {
    // Verify ownership
    const [business] = await db.promise().query("SELECT owner_user_id FROM businesses WHERE id = ?", [businessId]);
    if (business.length === 0) throw new Error("Business not found");
    if (business[0].owner_user_id !== userId) throw new Error("Unauthorized");

    const { name, phone, address, config } = data;
    await db.promise().query(
        "UPDATE businesses SET name = ?, phone = ?, address = ?, config = ? WHERE id = ?",
        [name, phone, address, JSON.stringify(config), businessId]
    );

    return { id: businessId, ...data };
};
