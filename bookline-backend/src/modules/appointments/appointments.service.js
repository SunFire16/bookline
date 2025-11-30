import db from "../../config/db_mysql.js";

export const createAppointment = async (businessId, data) => {
    const { service_id, employee_id, client_user_id, starts_at, ends_at, guest_name, guest_email, guest_phone, internal_notes } = data;

    // Format dates for MySQL
    const formatDate = (dateStr) => new Date(dateStr).toISOString().slice(0, 19).replace('T', ' ');
    const startsAtSQL = formatDate(starts_at);
    const endsAtSQL = formatDate(ends_at);

    // 1. Check availability (Basic overlap check)
    const [conflicts] = await db.promise().query(
        `SELECT id FROM appointments 
     WHERE employee_id = ? 
     AND status NOT IN ('cancelled', 'no_show')
     AND (
       (starts_at < ? AND ends_at > ?) OR
       (starts_at < ? AND ends_at > ?) OR
       (starts_at >= ? AND ends_at <= ?)
     )`,
        [employee_id, endsAtSQL, startsAtSQL, endsAtSQL, startsAtSQL, startsAtSQL, endsAtSQL]
    );

    if (conflicts.length > 0) {
        throw new Error("Slot not available");
    }

    // 2. Create appointment
    const [result] = await db.promise().query(
        `INSERT INTO appointments 
    (business_id, service_id, employee_id, client_user_id, starts_at, ends_at, guest_name, guest_email, guest_phone, internal_notes, status) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
        [businessId, service_id, employee_id, client_user_id, startsAtSQL, endsAtSQL, guest_name, guest_email, guest_phone, internal_notes]
    );

    return { id: result.insertId, ...data, status: 'pending' };
};

export const getAppointments = async (businessId, filters = {}) => {
    let query = "SELECT * FROM appointments WHERE business_id = ?";
    const params = [businessId];

    if (filters.employee_id) {
        query += " AND employee_id = ?";
        params.push(filters.employee_id);
    }

    if (filters.date) {
        query += " AND DATE(starts_at) = ?";
        params.push(filters.date);
    }

    if (filters.start_date && filters.end_date) {
        query += " AND starts_at >= ? AND starts_at <= ?";
        params.push(filters.start_date, filters.end_date);
    }

    query += " ORDER BY starts_at ASC";

    const [appointments] = await db.promise().query(query, params);
    return appointments;
};

export const updateAppointmentStatus = async (appointmentId, businessId, status) => {
    // Verify ownership
    const [appointment] = await db.promise().query("SELECT business_id FROM appointments WHERE id = ?", [appointmentId]);
    if (appointment.length === 0) throw new Error("Appointment not found");
    if (appointment[0].business_id !== businessId) throw new Error("Unauthorized");

    await db.promise().query("UPDATE appointments SET status = ? WHERE id = ?", [status, appointmentId]);
    return { id: appointmentId, status };
};
