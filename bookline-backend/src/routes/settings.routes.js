import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { getSettings, upsertSettings } from "../controllers/settings.controller.js";

const router = express.Router();

router.get("/", requireAuth, requireRole("owner","admin"), getSettings);
router.post("/", requireAuth, requireRole("owner","admin"), upsertSettings);

export default router;
