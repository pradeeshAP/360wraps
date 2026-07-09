const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.aboutValue, {
  name: "About Value",
  searchFields: ["title", "description"],
  sortableFields: ["order", "title", "createdAt"],
  reorderable: true,
});
