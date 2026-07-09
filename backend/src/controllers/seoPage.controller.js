const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");

// The 6 rows are fixed by the codebase (one per static page) — only
// `list`/`getOne`/`update` are wired in seoPage.routes.js. create/remove
// exist on this object (the factory always builds them) but are
// intentionally never exposed, since deleting one of these would just
// silently fall back to sitewide defaults for that page rather than do
// anything useful, and there's no legitimate reason to add a 7th row
// without also adding the corresponding static HTML page + route.
module.exports = createCrudController(prisma.seoPage, {
  name: "SEO page",
  softDelete: false,
  hasStatus: false,
  searchFields: ["slug", "metaTitle"],
  sortableFields: ["slug", "createdAt"],
  defaultOrderBy: { slug: "asc" },
});
