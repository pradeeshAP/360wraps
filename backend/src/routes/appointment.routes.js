const { createPublicSubmissionRouter } = require("../utils/routeFactory");
const controller = require("../controllers/appointment.controller");
const { appointmentPublicCreate, appointmentUpdate } = require("../validations/crm.schema");

module.exports = createPublicSubmissionRouter(controller, { createSchema: appointmentPublicCreate, updateSchema: appointmentUpdate });
