const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/service.controller");
const { serviceCreate, serviceUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: serviceCreate, updateSchema: serviceUpdate });
