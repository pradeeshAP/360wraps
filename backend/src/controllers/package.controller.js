const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.package, {
  name: "Package",
  searchFields: ["name", "slug"],
  sortableFields: ["name", "price", "createdAt"],
  defaultOrderBy: { createdAt: "desc" }, // Package has no `order` column — not reorderable
});
