const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { createPublicSubmissionRouter } = require("../utils/routeFactory");
const controller = require("../controllers/lead.controller");
const { leadPublicCreate, leadUpdate, leadBulkDelete, leadActivityCreate } = require("../validations/crm.schema");

module.exports = createPublicSubmissionRouter(controller, {
  createSchema: leadPublicCreate,
  updateSchema: leadUpdate,
  bulkDeleteSchema: leadBulkDelete,
  extraRoutes: [
    { method: "get", path: "/stats", middleware: [protect, controller.stats] },
    { method: "get", path: "/recent-activity", middleware: [protect, controller.recentActivity] },
    { method: "get", path: "/:id/activities", middleware: [protect, controller.listActivities] },
    { method: "post", path: "/:id/activities", middleware: [protect, validate(leadActivityCreate), controller.createActivity] },
    { method: "delete", path: "/:id/activities/:activityId", middleware: [protect, controller.deleteActivity] },
  ],
});
