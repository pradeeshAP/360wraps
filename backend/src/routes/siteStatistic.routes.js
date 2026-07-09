const { createSingletonRouter } = require("../utils/routeFactory");
const controller = require("../controllers/siteStatistic.controller");
const { siteStatisticUpdate } = require("../validations/settings.schema");

module.exports = createSingletonRouter(controller, { updateSchema: siteStatisticUpdate });
