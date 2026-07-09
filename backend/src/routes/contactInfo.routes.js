const { createSingletonRouter } = require("../utils/routeFactory");
const controller = require("../controllers/contactInfo.controller");
const { contactInfoUpdate } = require("../validations/settings.schema");

module.exports = createSingletonRouter(controller, { updateSchema: contactInfoUpdate });
