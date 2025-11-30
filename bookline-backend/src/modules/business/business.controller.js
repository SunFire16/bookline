import * as businessService from "./business.service.js";
import { z } from "zod";

const createBusinessSchema = z.object({
    name: z.string().min(2),
    slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
    type: z.string(),
    phone: z.string().optional(),
    address: z.string().optional(),
});

const updateBusinessSchema = z.object({
    name: z.string().min(2),
    phone: z.string().optional(),
    address: z.string().optional(),
    config: z.record(z.any()).optional(),
});

export const create = async (req, res) => {
    try {
        const data = createBusinessSchema.parse(req.body);
        const business = await businessService.createBusiness(req.user.id, data);
        res.status(201).json({ success: true, data: business });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, errors: error.errors });
        }
        res.status(400).json({ success: false, message: error.message });
    }
};

export const getMyBusinesses = async (req, res) => {
    try {
        const businesses = await businessService.getMyBusinesses(req.user.id);
        res.json({ success: true, data: businesses });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const update = async (req, res) => {
    try {
        const data = updateBusinessSchema.parse(req.body);
        const business = await businessService.updateBusiness(req.params.id, req.user.id, data);
        res.json({ success: true, data: business });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, errors: error.errors });
        }
        res.status(400).json({ success: false, message: error.message });
    }
};
