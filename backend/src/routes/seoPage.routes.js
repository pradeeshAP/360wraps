const express = require("express");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const controller = require("../controllers/seoPage.controller");
const { seoPageUpdate } = require("../validations/settings.schema");

// Hand-wired (not createCrudRouter) — deliberately no POST/DELETE. The 6
// pages are fixed by the codebase; only viewing and editing make sense.
const router = express.Router();

router.get("/", protect, controller.list);
router.get("/:id", protect, controller.getOne);
router.patch("/:id", protect, validate(seoPageUpdate), controller.update);

module.exports = router;
