import * as employeeService from "./employees.service.js";
import { z } from "zod";

const createEmployeeSchema = z.object({
    name: z.string().min(2),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    specialty: z.string().optional(),
    bio: z.string().optional(),
    avatar_url: z.string().optional(),
});

const updateEmployeeSchema = createEmployeeSchema.partial().extend({
    is_active: z.boolean().optional()
});

export const create = async (req, res) => {
    try {
        const businessId = req.body.business_id || req.query.business_id;
        if (!businessId) return res.status(400).json({ success: false, message: "Business ID required" });

        const data = createEmployeeSchema.parse(req.body);
        const employee = await employeeService.createEmployee(businessId, data);
        res.status(201).json({ success: true, data: employee });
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

        const employees = await employeeService.getEmployeesByBusiness(businessId);
        res.json({ success: true, data: employees });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const update = async (req, res) => {
    try {
        const businessId = req.body.business_id || req.query.business_id;
        const data = updateEmployeeSchema.parse(req.body);
        const employee = await employeeService.updateEmployee(req.params.id, businessId, data);
        res.json({ success: true, data: employee });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, errors: error.errors });
        }
        res.status(400).json({ success: false, message: error.message });
    }
};

export const remove = async (req, res) => {
    try {
        const businessId = req.query.business_id;
        await employeeService.deleteEmployee(req.params.id, businessId);
        res.json({ success: true, message: "Employee deleted" });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
