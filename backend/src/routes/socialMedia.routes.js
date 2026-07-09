const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/socialMedia.controller");
const { socialMediaCreate, socialMediaUpdate } = require("../validations/settings.schema");

module.exports = createCrudRouter(controller, { createSchema: socialMediaCreate, updateSchema: socialMediaUpdate });
