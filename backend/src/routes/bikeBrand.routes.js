const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/bikeBrand.controller");
const { bikeBrandCreate, bikeBrandUpdate } = require("../validations/vehicle.schema");

module.exports = createCrudRouter(controller, { createSchema: bikeBrandCreate, updateSchema: bikeBrandUpdate });
