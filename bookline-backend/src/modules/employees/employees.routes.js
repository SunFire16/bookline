import express from "express";
import * as employeeController from "./employees.controller.js";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";

const router = express.Router();

// Public routes (if any)
router.get("/", employeeController.list);

// Protected routes
router.use(authenticate);
router.post("/", authorize(["owner", "superadmin"]), employeeController.create);
router.put("/:id", authorize(["owner", "superadmin"]), employeeController.update);
router.delete("/:id", authorize(["owner", "superadmin"]), employeeController.remove);

export default router;
