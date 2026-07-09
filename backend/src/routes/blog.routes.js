const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/blog.controller");
const { blogCreate, blogUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: blogCreate, updateSchema: blogUpdate });
