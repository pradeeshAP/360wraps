const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/testimonial.controller");
const { testimonialCreate, testimonialUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: testimonialCreate, updateSchema: testimonialUpdate });
