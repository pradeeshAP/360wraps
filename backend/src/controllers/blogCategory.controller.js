const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.blogCategory, {
  name: "Blog category",
  searchFields: ["name", "slug"],
  sortableFields: ["order", "name", "createdAt"],
  reorderable: true,
});
