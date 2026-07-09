const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.fAQ, {
  name: "FAQ",
  searchFields: ["question", "answer"],
  sortableFields: ["order", "question", "createdAt"],
  reorderable: true,
});
