import express from "express";
import { availability } from "../controllers/availability.controller.js";
const router = express.Router();

router.get("/", availability);

export default router;
