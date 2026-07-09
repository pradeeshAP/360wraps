const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/founder.controller");
const { founderCreate, founderUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: founderCreate, updateSchema: founderUpdate });
