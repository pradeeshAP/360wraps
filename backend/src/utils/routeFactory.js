const express = require("express");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");

// 30s matches js/api.js's own in-memory request cache TTL — the server
// confirming what the client already assumes lets the browser (and any
// CDN in front of it later) skip the round-trip entirely within that
// window, rather than only deduping requests already in flight. Never
// applied to protected/admin-only reads — those can carry PII (leads,
// enquiries, appointments) that a shared cache must never store.
function publicCacheControl(req, res, next) {
  res.set("Cache-Control", "public, max-age=30");
  next();
}

/**
 * Wires the standard REST surface for a CRUD controller built with
 * createCrudController: public GET (list/getOne), admin-only writes.
 *
 * @param {object} controller - result of createCrudController
 * @param {object} options
 * @param {import('zod').ZodSchema} [options.createSchema]
 * @param {import('zod').ZodSchema} [options.updateSchema]
 * @param {boolean} [options.publicRead=true] - if false, GET routes also require admin auth
 */
function createCrudRouter(controller, options = {}) {
  const { createSchema, updateSchema, bulkDeleteSchema, extraRoutes = [], publicRead = true } = options;
  const router = express.Router();

  const readGuards = publicRead ? [publicCacheControl] : [protect];

  router.get("/", ...readGuards, controller.list);

  router.post("/", protect, ...(createSchema ? [validate(createSchema)] : []), controller.create);

  // Literal paths (/reorder, /bulk-delete, /export, any extraRoutes) must be
  // registered before the `/:id` wildcard, otherwise Express would match
  // e.g. GET /export as `:id === "export"`.
  if (controller.reorder) {
    router.patch("/reorder", protect, controller.reorder);
  }
  if (controller.bulkDelete) {
    router.post("/bulk-delete", protect, ...(bulkDeleteSchema ? [validate(bulkDeleteSchema)] : []), controller.bulkDelete);
  }
  if (controller.exportCsv) {
    router.get("/export", protect, controller.exportCsv);
  }
  extraRoutes.forEach(({ method, path, middleware }) => router[method](path, ...middleware));

  router.get("/:id", ...readGuards, controller.getOne);
  router.patch("/:id", protect, ...(updateSchema ? [validate(updateSchema)] : []), controller.update);
  router.delete("/:id", protect, controller.remove);

  if (controller.restore) {
    router.patch("/:id/restore", protect, controller.restore);
  }

  return router;
}

/**
 * Wires a singleton config resource built with createSingletonController:
 * public GET, admin-only PUT. No create/list/delete — there's only ever one row.
 */
function createSingletonRouter(controller, options = {}) {
  const { updateSchema, publicRead = true } = options;
  const router = express.Router();

  router.get("/", ...(publicRead ? [publicCacheControl] : [protect]), controller.get);
  router.put("/", protect, ...(updateSchema ? [validate(updateSchema)] : []), controller.update);

  return router;
}

/**
 * For resources the public can create but only admins can read/manage
 * (Lead, Enquiry, Appointment): POST is open — it's a contact/booking form
 * submission — every other verb requires admin auth.
 */
function createPublicSubmissionRouter(controller, options = {}) {
  const { createSchema, updateSchema, bulkDeleteSchema, extraRoutes = [] } = options;
  const router = express.Router();

  router.post("/", ...(createSchema ? [validate(createSchema)] : []), controller.create);
  router.get("/", protect, controller.list);

  // Literal paths must be registered before the `/:id` wildcard — see the
  // matching comment in createCrudRouter above.
  if (controller.bulkDelete) {
    router.post("/bulk-delete", protect, ...(bulkDeleteSchema ? [validate(bulkDeleteSchema)] : []), controller.bulkDelete);
  }
  if (controller.exportCsv) {
    router.get("/export", protect, controller.exportCsv);
  }
  extraRoutes.forEach(({ method, path, middleware }) => router[method](path, ...middleware));

  router.get("/:id", protect, controller.getOne);
  router.patch("/:id", protect, ...(updateSchema ? [validate(updateSchema)] : []), controller.update);
  router.delete("/:id", protect, controller.remove);

  if (controller.restore) {
    router.patch("/:id/restore", protect, controller.restore);
  }

  return router;
}

module.exports = { createCrudRouter, createSingletonRouter, createPublicSubmissionRouter };
