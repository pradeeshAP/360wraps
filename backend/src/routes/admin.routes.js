const express = require("express");
const adminController = require("../controllers/admin.controller");
const { protect, restrictTo } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { adminCreateSchema, adminUpdateSchema } = require("../validations/admin.schema");

const router = express.Router();

// Open to any authenticated admin — registered before the SUPER_ADMIN gate
// below, since it's just a teammate roster for "assign to" dropdowns, not
// admin-account management.
router.get("/assignable", protect, adminController.listAssignable);

// Every route below manages OTHER admin accounts — restricted to SUPER_ADMIN.
router.use(protect, restrictTo("SUPER_ADMIN"));

router.get("/", adminController.list);
router.post("/", validate(adminCreateSchema), adminController.create);
router.patch("/:id", validate(adminUpdateSchema), adminController.update);
router.delete("/:id", adminController.deactivate);

module.exports = router;
