import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  createService, listServices, updateService, deleteService
} from "../controllers/service.controller.js";

const router = express.Router();

router.get("/", listServices);
router.post("/", requireAuth, requireRole("owner","admin"), createService);
router.put("/:id", requireAuth, requireRole("owner","admin"), updateService);
router.delete("/:id", requireAuth, requireRole("owner","admin"), deleteService);

export default router;
