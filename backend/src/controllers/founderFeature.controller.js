const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.founderFeature, {
  name: "Founder Feature",
  searchFields: ["title", "description"],
  sortableFields: ["order", "title", "createdAt"],
  reorderable: true,
});
