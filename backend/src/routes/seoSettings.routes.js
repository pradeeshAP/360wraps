const { createSingletonRouter } = require("../utils/routeFactory");
const controller = require("../controllers/seoSettings.controller");
const { seoSettingsUpdate } = require("../validations/settings.schema");

module.exports = createSingletonRouter(controller, { updateSchema: seoSettingsUpdate });
