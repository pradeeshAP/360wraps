const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.whyChooseItem, {
  name: "Why Choose Item",
  searchFields: ["title", "description"],
  sortableFields: ["order", "title", "createdAt"],
  reorderable: true,
});
