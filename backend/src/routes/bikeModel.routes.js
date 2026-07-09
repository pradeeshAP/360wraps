const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/bikeModel.controller");
const { bikeModelCreate, bikeModelUpdate } = require("../validations/vehicle.schema");

module.exports = createCrudRouter(controller, { createSchema: bikeModelCreate, updateSchema: bikeModelUpdate });
