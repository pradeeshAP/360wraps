const { createCrudRouter } = require("../utils/routeFactory");
const controller = require("../controllers/teamMember.controller");
const { teamMemberCreate, teamMemberUpdate } = require("../validations/content.schema");

module.exports = createCrudRouter(controller, { createSchema: teamMemberCreate, updateSchema: teamMemberUpdate });
