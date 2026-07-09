const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/carBrand.controller");
const { carBrandCreate, carBrandUpdate } = require("../validations/vehicle.schema");

module.exports = createCrudRouter(controller, { createSchema: carBrandCreate, updateSchema: carBrandUpdate });
