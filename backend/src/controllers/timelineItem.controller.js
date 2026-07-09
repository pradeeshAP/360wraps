const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.timelineItem, {
  name: "Timeline Item",
  searchFields: ["year", "title", "description"],
  sortableFields: ["order", "year", "createdAt"],
  reorderable: true,
});
