const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/faq.controller");
const { faqCreate, faqUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: faqCreate, updateSchema: faqUpdate });
