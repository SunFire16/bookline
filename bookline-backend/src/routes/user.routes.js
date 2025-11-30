import express from "express";
import { ping, createUser } from "../controllers/user.controller.js";
const router = express.Router();

router.get("/", ping);
router.post("/", createUser);

export default router;
