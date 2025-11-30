import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  createSchedule, listSchedules, updateSchedule, deleteSchedule
} from "../controllers/schedule.controller.js";

const router = express.Router();

router.get("/", listSchedules);
router.post("/", requireAuth, requireRole("owner","admin"), createSchedule);
router.put("/:id", requireAuth, requireRole("owner","admin"), updateSchedule);
router.delete("/:id", requireAuth, requireRole("owner","admin"), deleteSchedule);

export default router;
