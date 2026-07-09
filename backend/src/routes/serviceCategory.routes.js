const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/serviceCategory.controller");
const { serviceCategoryCreate, serviceCategoryUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: serviceCategoryCreate, updateSchema: serviceCategoryUpdate });
