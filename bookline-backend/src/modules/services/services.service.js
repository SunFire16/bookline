import db from "../../config/db_mysql.js";

export const createService = async (businessId, data) => {
    const { name, description, price, duration_min, padding_before_min, padding_after_min, category, image_url } = data;

    const [result] = await db.promise().query(
        "INSERT INTO services (business_id, name, description, price, duration_min, padding_before_min, padding_after_min, category, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [businessId, name, description, price, duration_min, padding_before_min || 0, padding_after_min || 0, category, image_url]
    );

    return { id: result.insertId, businessId, ...data };
};

export const getServicesByBusiness = async (businessId) => {
    const [services] = await db.promise().query("SELECT * FROM services WHERE business_id = ? AND is_active = TRUE", [businessId]);
    return services;
};

export const updateService = async (serviceId, businessId, data) => {
    // Verify ownership
    const [service] = await db.promise().query("SELECT business_id FROM services WHERE id = ?", [serviceId]);
    if (service.length === 0) throw new Error("Service not found");
    if (service[0].business_id !== businessId) throw new Error("Unauthorized");

    const { name, description, price, duration_min, padding_before_min, padding_after_min, category, image_url, is_active } = data;

    // Construct dynamic query
    // For simplicity, updating all fields for now
    await db.promise().query(
        "UPDATE services SET name = ?, description = ?, price = ?, duration_min = ?, padding_before_min = ?, padding_after_min = ?, category = ?, image_url = ?, is_active = ? WHERE id = ?",
        [name, description, price, duration_min, padding_before_min, padding_after_min, category, image_url, is_active, serviceId]
    );

    return { id: serviceId, ...data };
};

export const deleteService = async (serviceId, businessId) => {
    const [service] = await db.promise().query("SELECT business_id FROM services WHERE id = ?", [serviceId]);
    if (service.length === 0) throw new Error("Service not found");
    if (service[0].business_id !== businessId) throw new Error("Unauthorized");

    await db.promise().query("UPDATE services SET is_active = FALSE WHERE id = ?", [serviceId]);
    return { success: true };
};
