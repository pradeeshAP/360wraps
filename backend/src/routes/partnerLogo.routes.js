const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/partnerLogo.controller");
const { partnerLogoCreate, partnerLogoUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: partnerLogoCreate, updateSchema: partnerLogoUpdate });
