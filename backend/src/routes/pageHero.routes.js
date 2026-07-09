const express = require("express");
const { protect } = require("../middleware/auth");
const { getOne, update } = require("../controllers/pageHero.controller");

const router = express.Router();

router.get("/:page", getOne);
router.put("/:page", protect, update);

module.exports = router;
