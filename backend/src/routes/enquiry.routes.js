const { createPublicSubmissionRouter } = require("../utils/routeFactory");
const controller = require("../controllers/enquiry.controller");
const { enquiryPublicCreate, enquiryUpdate } = require("../validations/crm.schema");

module.exports = createPublicSubmissionRouter(controller, { createSchema: enquiryPublicCreate, updateSchema: enquiryUpdate });
