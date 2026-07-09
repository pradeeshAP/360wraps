const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/carModel.controller");
const { carModelCreate, carModelUpdate } = require("../validations/vehicle.schema");

module.exports = createCrudRouter(controller, { createSchema: carModelCreate, updateSchema: carModelUpdate });
