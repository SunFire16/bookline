import * as appointmentService from "./appointments.service.js";
import { z } from "zod";

const createAppointmentSchema = z.object({
    service_id: z.number(),
    employee_id: z.number(),
    client_user_id: z.number().optional().nullable(),
    starts_at: z.string().datetime(), // ISO string
    ends_at: z.string().datetime(),
    guest_name: z.string().optional(),
    guest_email: z.string().email().optional(),
    guest_phone: z.string().optional(),
    internal_notes: z.string().optional(),
});

export const create = async (req, res) => {
    try {
        const businessId = req.body.business_id || req.query.business_id;
        if (!businessId) return res.status(400).json({ success: false, message: "Business ID required" });

        const data = createAppointmentSchema.parse(req.body);

        // Basic validation: starts_at < ends_at
        if (new Date(data.starts_at) >= new Date(data.ends_at)) {
            return res.status(400).json({ success: false, message: "End time must be after start time" });
        }

        const appointment = await appointmentService.createAppointment(businessId, data);
        res.status(201).json({ success: true, data: appointment });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, errors: error.errors });
        }
        res.status(400).json({ success: false, message: error.message });
    }
};

export const list = async (req, res) => {
    try {
        const businessId = req.query.business_id;
        if (!businessId) return res.status(400).json({ success: false, message: "Business ID required" });

        const filters = {
            employee_id: req.query.employee_id,
            date: req.query.date,
            start_date: req.query.start_date,
            end_date: req.query.end_date
        };

        const appointments = await appointmentService.getAppointments(businessId, filters);
        res.json({ success: true, data: appointments });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updateStatus = async (req, res) => {
    try {
        const businessId = req.body.business_id || req.query.business_id;
        const { status } = req.body;

        if (!['pending', 'confirmed', 'completed', 'cancelled', 'no_show'].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status" });
        }

        const result = await appointmentService.updateAppointmentStatus(req.params.id, businessId, status);
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
