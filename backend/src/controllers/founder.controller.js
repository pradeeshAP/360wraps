const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.founder, {
  name: "Founder",
  searchFields: ["name", "title"],
  sortableFields: ["order", "name", "createdAt"],
  reorderable: true,
  imageFields: ["image"],
});
