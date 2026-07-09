const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.socialMedia, {
  name: "Social media link",
  softDelete: false,
  filterFields: ["platform"],
  sortableFields: ["order", "platform", "createdAt"],
  reorderable: true,
});
