const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");
const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/gallery.controller");
const { galleryCreate, galleryUpdate, galleryBulkDelete } = require("../validations/gallery.schema");

const router = createCrudRouter(controller, {
  createSchema: galleryCreate,
  updateSchema: galleryUpdate,
  bulkDeleteSchema: galleryBulkDelete,
});

router.post("/bulk-upload", protect, upload.array("images", 30), upload.validateImageContent, controller.bulkUpload);

module.exports = router;
