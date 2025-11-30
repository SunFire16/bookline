import express from "express";
import * as serviceController from "./services.controller.js";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";

const router = express.Router();

// Public routes (if any)
router.get("/", serviceController.list);

// Protected routes
router.use(authenticate);
router.post("/", authorize(["owner", "superadmin"]), serviceController.create);
router.put("/:id", authorize(["owner", "superadmin"]), serviceController.update);
router.delete("/:id", authorize(["owner", "superadmin"]), serviceController.remove);

export default router;
