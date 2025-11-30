// Missing route handler to redirect /auth/* to /api/auth/*
// This is a workaround for backwards compatibility

import express from "express";
const router = express.Router();

// Redirect all /auth requests to /api/auth
router.all("/login", (req, res) => {
    res.redirect(307, "/api/auth/login");
});

router.all("/register", (req, res) => {
    res.redirect(307, "/api/auth/register");
});

router.all("/me", (req, res) => {
    res.redirect(307, "/api/auth/me");
});

export default router;
