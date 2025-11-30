import express from "express";
import { createAppointment, updateStatus } from "../controllers/appointments.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.post("/", requireAuth, createAppointment);
router.put("/:id/status", requireAuth, requireRole("owner","staff","admin"), updateStatus);

export default router;
