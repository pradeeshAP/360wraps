const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/founderFeature.controller");
const { founderFeatureCreate, founderFeatureUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: founderFeatureCreate, updateSchema: founderFeatureUpdate });
