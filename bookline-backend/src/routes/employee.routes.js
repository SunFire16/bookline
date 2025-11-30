import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  createEmployee, listEmployees, updateEmployee, deleteEmployee
} from "../controllers/employee.controller.js";

const router = express.Router();

router.get("/", listEmployees);
router.post("/", requireAuth, requireRole("owner","admin"), createEmployee);
router.put("/:id", requireAuth, requireRole("owner","admin"), updateEmployee);
router.delete("/:id", requireAuth, requireRole("owner","admin"), deleteEmployee);

export default router;
