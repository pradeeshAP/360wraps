const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/package.controller");
const { packageCreate, packageUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: packageCreate, updateSchema: packageUpdate });
