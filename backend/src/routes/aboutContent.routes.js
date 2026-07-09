const { createSingletonRouter } = require("../utils/routeFactory");
const controller = require("../controllers/aboutContent.controller");
const { aboutContentUpdate } = require("../validations/settings.schema");

module.exports = createSingletonRouter(controller, { updateSchema: aboutContentUpdate });
