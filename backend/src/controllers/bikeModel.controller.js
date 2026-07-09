const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.bikeModel, {
  name: "Bike model",
  searchFields: ["name", "slug"],
  filterFields: ["bikeBrandId"],
  sortableFields: ["order", "name", "createdAt"],
  reorderable: true,
  include: { bikeBrand: true },
  imageFields: ["image"],
});
