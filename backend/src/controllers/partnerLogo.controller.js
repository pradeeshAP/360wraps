const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.partnerLogo, {
  name: "Partner Logo",
  searchFields: ["name", "category"],
  filterFields: ["category"],
  sortableFields: ["order", "name", "category", "createdAt"],
  reorderable: true,
  imageFields: ["logo"],
});
