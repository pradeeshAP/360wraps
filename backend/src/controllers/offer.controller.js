const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.offer, {
  name: "Offer",
  searchFields: ["title", "description", "code"],
  sortableFields: ["order", "title", "validFrom", "validTo", "createdAt"],
  reorderable: true,
  imageFields: ["image"],
});
