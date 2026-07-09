const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.heroSlide, {
  name: "Hero slide",
  searchFields: ["title", "subtitle"],
  sortableFields: ["order", "title", "createdAt"],
  reorderable: true,
  imageFields: ["image"],
});
