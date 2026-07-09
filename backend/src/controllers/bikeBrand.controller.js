const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

module.exports = createCrudController(prisma.bikeBrand, {
  name: "Bike brand",
  searchFields: ["name", "slug"],
  sortableFields: ["order", "name", "createdAt"],
  reorderable: true,
  // Only consumed by the public bikes.html page (admin model management goes
  // through the separate /bike-models resource) — filtering status here
  // server-side, not just deletedAt, means the client no longer has to
  // fetch and discard draft models on every page load.
  include: { models: { where: { deletedAt: null, status: "PUBLISHED" }, orderBy: { order: "asc" } } },
  imageFields: ["logo", "banner"],
});
