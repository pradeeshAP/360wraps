const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.galleryCategory, {
  name: "Gallery category",
  searchFields: ["name", "slug"],
  sortableFields: ["order", "name", "createdAt"],
  reorderable: true,
});
