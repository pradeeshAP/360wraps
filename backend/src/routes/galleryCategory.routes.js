const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/galleryCategory.controller");
const { galleryCategoryCreate, galleryCategoryUpdate } = require("../validations/gallery.schema");

module.exports = createCrudRouter(controller, { createSchema: galleryCategoryCreate, updateSchema: galleryCategoryUpdate });
