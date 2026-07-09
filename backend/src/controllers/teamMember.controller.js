const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.teamMember, {
  name: "Team member",
  searchFields: ["name", "role"],
  sortableFields: ["order", "name", "createdAt"],
  reorderable: true,
  imageFields: ["image"],
});
