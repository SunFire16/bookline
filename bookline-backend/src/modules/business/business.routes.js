import express from "express";
import * as businessController from "./business.controller.js";
import { authenticate, authorize } from "../../middleware/auth.middleware.js";

const router = express.Router();

// Protected routes
router.use(authenticate);

router.post("/", authorize(["owner", "superadmin"]), businessController.create);
router.get("/me", authorize(["owner", "superadmin"]), businessController.getMyBusinesses);
router.put("/:id", authorize(["owner", "superadmin"]), businessController.update);

export default router;
