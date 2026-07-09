const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/blogCategory.controller");
const { blogCategoryCreate, blogCategoryUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: blogCategoryCreate, updateSchema: blogCategoryUpdate });
