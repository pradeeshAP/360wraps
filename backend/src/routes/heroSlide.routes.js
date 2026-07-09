const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/heroSlide.controller");
const { heroSlideCreate, heroSlideUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: heroSlideCreate, updateSchema: heroSlideUpdate });
