const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.carModel, {
  name: "Car model",
  searchFields: ["name", "slug"],
  filterFields: ["carBrandId"],
  sortableFields: ["order", "name", "createdAt"],
  reorderable: true,
  include: { carBrand: true },
  imageFields: ["image"],
});
