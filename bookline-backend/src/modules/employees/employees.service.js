import db from "../../config/db_mysql.js";

export const createEmployee = async (businessId, data) => {
    const { name, email, phone, specialty, bio, avatar_url } = data;

    const [result] = await db.promise().query(
        "INSERT INTO employees (business_id, name, email, phone, specialty, bio, avatar_url) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [businessId, name, email, phone, specialty, bio, avatar_url]
    );

    return { id: result.insertId, businessId, ...data };
};

export const getEmployeesByBusiness = async (businessId) => {
    const [employees] = await db.promise().query("SELECT * FROM employees WHERE business_id = ? AND is_active = TRUE", [businessId]);
    return employees;
};

export const updateEmployee = async (employeeId, businessId, data) => {
    // Verify ownership
    const [employee] = await db.promise().query("SELECT business_id FROM employees WHERE id = ?", [employeeId]);
    if (employee.length === 0) throw new Error("Employee not found");
    if (employee[0].business_id !== businessId) throw new Error("Unauthorized");

    const { name, email, phone, specialty, bio, avatar_url, is_active } = data;

    await db.promise().query(
        "UPDATE employees SET name = ?, email = ?, phone = ?, specialty = ?, bio = ?, avatar_url = ?, is_active = ? WHERE id = ?",
        [name, email, phone, specialty, bio, avatar_url, is_active, employeeId]
    );

    return { id: employeeId, ...data };
};

export const deleteEmployee = async (employeeId, businessId) => {
    const [employee] = await db.promise().query("SELECT business_id FROM employees WHERE id = ?", [employeeId]);
    if (employee.length === 0) throw new Error("Employee not found");
    if (employee[0].business_id !== businessId) throw new Error("Unauthorized");

    await db.promise().query("UPDATE employees SET is_active = FALSE WHERE id = ?", [employeeId]);
    return { success: true };
};
