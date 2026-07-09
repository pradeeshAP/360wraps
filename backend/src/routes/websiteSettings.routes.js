const { createSingletonRouter } = require("../utils/routeFactory");
const controller = require("../controllers/websiteSettings.controller");
const { websiteSettingsUpdate } = require("../validations/settings.schema");

module.exports = createSingletonRouter(controller, { updateSchema: websiteSettingsUpdate });
