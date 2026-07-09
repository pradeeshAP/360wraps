const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/offer.controller");
const { offerCreate, offerUpdate } = require("../validations/crm.schema");

module.exports = createCrudRouter(controller, { createSchema: offerCreate, updateSchema: offerUpdate });
