const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.service, {
  name: "Service",
  searchFields: ["name", "slug", "description"],
  filterFields: ["categoryId"],
  sortableFields: ["order", "name", "price", "createdAt"],
  reorderable: true,
  include: { category: true },
  imageFields: ["image"],
});
