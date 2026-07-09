const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/timelineItem.controller");
const { timelineItemCreate, timelineItemUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: timelineItemCreate, updateSchema: timelineItemUpdate });
