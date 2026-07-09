const express = require("express");
const authController = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth");
const { loginLimiter, forgotPasswordLimiter } = require("../middleware/rateLimiter");
const validate = require("../middleware/validate");
const requireTrustedOrigin = require("../middleware/csrf");
const { loginSchema, changePasswordSchema, forgotPasswordSchema, resetPasswordSchema } = require("../validations/auth.schema");

const router = express.Router();

router.post("/login", loginLimiter, validate(loginSchema), authController.login);
// These two authenticate purely via the ambient httpOnly cookie (no
// Authorization header required) — the only routes in this API that need
// an explicit CSRF check. See middleware/csrf.js for why nothing else does.
router.post("/refresh", requireTrustedOrigin, authController.refresh);
router.post("/logout", requireTrustedOrigin, authController.logout);
router.post("/forgot-password", forgotPasswordLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
router.post("/reset-password", forgotPasswordLimiter, validate(resetPasswordSchema), authController.resetPassword);

router.get("/me", protect, authController.me);
router.post("/logout-all", protect, authController.logoutAll);
router.get("/sessions", protect, authController.listSessions);
router.delete("/sessions/:id", protect, authController.revokeSession);
router.patch("/change-password", protect, validate(changePasswordSchema), authController.changePassword);

module.exports = router;
