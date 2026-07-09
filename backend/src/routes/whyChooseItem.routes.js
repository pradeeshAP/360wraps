const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/whyChooseItem.controller");
const { whyChooseItemCreate, whyChooseItemUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: whyChooseItemCreate, updateSchema: whyChooseItemUpdate });
