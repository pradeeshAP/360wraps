const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/aboutValue.controller");
const { aboutValueCreate, aboutValueUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: aboutValueCreate, updateSchema: aboutValueUpdate });
