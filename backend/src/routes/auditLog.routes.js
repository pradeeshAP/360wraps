const express = require("express");
const { protect } = require("../middleware/auth");
const controller = require("../controllers/auditLog.controller");

const router = express.Router();

// Any authenticated admin can view the audit trail (per the explicit
// scoping decision made when this hardening pass was scoped: no new
// role-based restrictions beyond the existing SUPER_ADMIN-only admin
// account management). Read-only — see auditLog.controller.js.
router.get("/", protect, controller.list);

module.exports = router;
