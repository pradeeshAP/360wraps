const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.testimonial, {
  name: "Testimonial",
  searchFields: ["name", "role", "text"],
  sortableFields: ["order", "name", "rating", "createdAt"],
  reorderable: true,
  imageFields: ["image"],
});
