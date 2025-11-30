import express from "express";
import * as appointmentController from "./appointments.controller.js";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";

const router = express.Router();

// Public routes (e.g. for booking widget, might need API key or public token later)
// For now, let's assume booking requires at least a guest token or we open it up.
// But the prompt says "client or user (cliente final que agenda citas)".
// Let's allow public POST for booking if we want guest checkout, but maybe restrict listing.
router.post("/", appointmentController.create); // Allow public booking for now (guest)

// Protected routes
router.use(authenticate);
router.get("/", authorize(["owner", "employee", "superadmin"]), appointmentController.list);
router.patch("/:id/status", authorize(["owner", "employee", "superadmin"]), appointmentController.updateStatus);

export default router;
