const express = require("express");
const upload = require("../middleware/upload");
const { protect } = require("../middleware/auth");
const { uploadImage, deleteImage } = require("../controllers/upload.controller");

const router = express.Router();

router.post("/image", protect, upload.single("image"), upload.validateImageContent, uploadImage);
router.delete("/image", protect, deleteImage);

module.exports = router;
