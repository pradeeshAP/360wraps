const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.blog, {
  name: "Blog post",
  searchFields: ["title", "slug", "excerpt"],
  filterFields: ["categoryId"],
  sortableFields: ["order", "title", "publishedAt", "createdAt"],
  reorderable: true,
  include: { category: true },
  imageFields: ["image"],
});
