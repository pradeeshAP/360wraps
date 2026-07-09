const prisma = require("../config/prisma");
const AppError = require("./AppError");
const catchAsync = require("./catchAsync");
const cloudinaryService = require("./cloudinaryService");
const { writeAuditLog, contextFromRequest } = require("./auditLog");

/**
 * Fire-and-forget cleanup of any configured image field whose value
 * actually changed between `existing` and the incoming `data` — this is
 * what makes "replace" work transparently for every resource: the admin
 * UI just uploads a new image and PATCHes the new URL in, and whichever
 * old Cloudinary asset that URL replaced gets deleted here without any
 * resource-specific code. Never throws — a Cloudinary hiccup must not
 * block the database write that triggered it.
 */
async function cleanupImageFields(imageFields, existing, data) {
  if (!imageFields || !imageFields.length || !existing) return;
  await Promise.all(
    imageFields.map((field) => cloudinaryService.cleanupReplacedImage(existing[field], data[field]))
  );
}

/**
 * CSV-cell escaping: quotes any value containing a comma/quote/newline, and
 * neutralizes Excel/Sheets formula injection by prefixing a leading
 * =/+/-/@ with a single quote (the classic CSV-export XSS-adjacent risk —
 * a "name" of `=cmd|'/c calc'!A1` opened in Excel would otherwise execute).
 */
function csvCell(value) {
  let str = value === null || value === undefined ? "" : value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@]/.test(str)) str = `'${str}`;
  if (/[",\n]/.test(str)) str = `"${str.replace(/"/g, '""')}"`;
  return str;
}

/** Names of fields whose value actually changed between the prior row and an incoming partial update — used to build a readable audit-log summary without logging full field values (some, like a blog body, could be huge). */
function diffFields(existing, data) {
  const changed = [];
  for (const key of Object.keys(data)) {
    const before = existing[key] instanceof Date ? existing[key].toISOString() : existing[key];
    const after = data[key] instanceof Date ? data[key].toISOString() : data[key];
    if (JSON.stringify(before) !== JSON.stringify(after)) changed.push(key);
  }
  return changed;
}

/**
 * Builds the standard list/getOne/create/update/remove(/restore/reorder)
 * handlers for a Prisma model that follows this project's CMS conventions:
 * soft delete via a nullable `deletedAt`, `order` for manual sorting,
 * `status` (DRAFT/PUBLISHED) for publish state. Every CRUD resource in this
 * API is a thin controller built on top of this factory — keeps 20+
 * near-identical resources from turning into 20+ copies of the same bugs.
 *
 * @param {object} model - a Prisma model delegate, e.g. prisma.heroSlide
 * @param {object} options
 * @param {string} options.name - human-readable name used in error messages
 * @param {boolean} [options.softDelete=true] - whether the model has a deletedAt column
 * @param {boolean} [options.hasStatus=true] - whether the model has a `status` (DRAFT/PUBLISHED) column
 * @param {boolean} [options.reorderable=false] - whether to expose PATCH /reorder (requires an `order` column)
 * @param {string[]} [options.searchFields] - string fields eligible for ?search=
 * @param {string[]} [options.sortableFields] - fields client may sort by via ?sortBy=&sortOrder=
 * @param {object} [options.defaultOrderBy] - Prisma orderBy default
 * @param {object} [options.include] - Prisma include for nested relations
 * @param {{name: string, type?: "string"|"boolean"}[]} [options.filterFields] - extra exact-match query filters (e.g. categoryId, type)
 * @param {boolean} [options.bulkDeletable=false] - whether to expose POST /bulk-delete ({ ids: string[] })
 * @param {boolean} [options.exportable=false] - whether to expose GET /export (CSV of every row matching the current list filters, unpaginated)
 * @param {(string|{label: string, value: (row: object) => unknown})[]} [options.exportFields] - CSV columns; defaults to every model field on the first row
 */
function createCrudController(model, options = {}) {
  const {
    name = "Record",
    softDelete = true,
    hasStatus = true,
    reorderable = false,
    searchFields = [],
    sortableFields = [],
    defaultOrderBy = { order: "asc" },
    include,
    filterFields = [],
    imageFields = [],
    bulkDeletable = false,
    exportable = false,
    exportFields,
  } = options;

  function buildWhere(query) {
    const where = {};
    if (softDelete) {
      if (query.includeDeleted === "true") {
        // no filter — include both trashed and active rows
      } else if (query.deleted === "true") {
        where.deletedAt = { not: null }; // trash view
      } else {
        where.deletedAt = null;
      }
    }

    if (hasStatus && (query.status === "DRAFT" || query.status === "PUBLISHED")) {
      where.status = query.status;
    }
    if (query.isFeatured === "true") where.isFeatured = true;
    if (query.isFeatured === "false") where.isFeatured = false;

    for (const field of filterFields) {
      const fieldName = typeof field === "string" ? field : field.name;
      const fieldType = typeof field === "string" ? "string" : field.type || "string";
      const raw = query[fieldName];
      if (raw === undefined) continue;
      where[fieldName] = fieldType === "boolean" ? raw === "true" : raw;
    }

    if (query.search && searchFields.length) {
      where.OR = searchFields.map((field) => ({ [field]: { contains: query.search, mode: "insensitive" } }));
    }
    return where;
  }

  function buildOrderBy(query) {
    if (query.sortBy && sortableFields.includes(query.sortBy)) {
      return { [query.sortBy]: query.sortOrder === "desc" ? "desc" : "asc" };
    }
    return defaultOrderBy;
  }

  const list = catchAsync(async (req, res) => {
    const where = buildWhere(req.query);
    const orderBy = buildOrderBy(req.query);

    // Pagination is always on, not opt-in — without a default cap here, a
    // caller that simply forgets `?limit=` (or a future API consumer that
    // never knew about the convention) triggers a full unbounded table
    // scan. Every first-party caller already passes an explicit limit, so
    // this default only changes behavior for callers that previously got
    // every row back, which was never a deliberate feature of this route
    // (see exportCsv below for the actual "every matching row" use case).
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limitRaw = parseInt(req.query.limit, 10);
    const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 100) : 50;

    const [data, total] = await Promise.all([
      model.findMany({
        where,
        include,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      model.count({ where }),
    ]);

    res.status(200).json({
      status: "success",
      count: data.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data,
    });
  });

  const getOne = catchAsync(async (req, res, next) => {
    const record = await model.findUnique({ where: { id: req.params.id }, include });
    if (!record || (softDelete && record.deletedAt && req.query.includeDeleted !== "true")) {
      return next(new AppError(`${name} not found.`, 404));
    }
    res.status(200).json({ status: "success", data: record });
  });

  const create = catchAsync(async (req, res) => {
    const record = await model.create({ data: req.body, include });
    const label = record.name || record.title || record.email || null;
    writeAuditLog(contextFromRequest(req), "CREATE", name, { resourceId: record.id, summary: label ? `Created: ${label}` : "Created" });
    res.status(201).json({ status: "success", data: record });
  });

  const update = catchAsync(async (req, res, next) => {
    const existing = await model.findUnique({ where: { id: req.params.id } });
    if (!existing) return next(new AppError(`${name} not found.`, 404));

    const record = await model.update({ where: { id: req.params.id }, data: req.body, include });
    cleanupImageFields(imageFields, existing, req.body).catch(() => {});

    const changedFields = diffFields(existing, req.body);
    if (changedFields.length) {
      writeAuditLog(contextFromRequest(req), "UPDATE", name, {
        resourceId: req.params.id,
        summary: `Updated ${changedFields.length} field(s): ${changedFields.join(", ")}`,
        metadata: { changedFields },
      });
    }

    res.status(200).json({ status: "success", data: record });
  });

  const remove = catchAsync(async (req, res, next) => {
    const existing = await model.findUnique({ where: { id: req.params.id } });
    if (!existing) return next(new AppError(`${name} not found.`, 404));

    if (softDelete) {
      await model.update({ where: { id: req.params.id }, data: { deletedAt: new Date() } });
      writeAuditLog(contextFromRequest(req), "DELETE", name, { resourceId: req.params.id, summary: "Moved to trash" });
      res.status(200).json({ status: "success", message: `${name} moved to trash.` });
    } else {
      await model.delete({ where: { id: req.params.id } });
      writeAuditLog(contextFromRequest(req), "DELETE", name, { resourceId: req.params.id, summary: "Permanently deleted" });
      res.status(200).json({ status: "success", message: `${name} deleted.` });
    }
  });

  const handlers = { list, getOne, create, update, remove };

  if (softDelete) {
    handlers.restore = catchAsync(async (req, res, next) => {
      const existing = await model.findUnique({ where: { id: req.params.id } });
      if (!existing) return next(new AppError(`${name} not found.`, 404));
      const record = await model.update({ where: { id: req.params.id }, data: { deletedAt: null } });
      writeAuditLog(contextFromRequest(req), "RESTORE", name, { resourceId: req.params.id, summary: "Restored from trash" });
      res.status(200).json({ status: "success", data: record });
    });
  }

  if (reorderable) {
    handlers.reorder = catchAsync(async (req, res, next) => {
      const { items } = req.body;
      if (!Array.isArray(items) || !items.length) {
        return next(new AppError("`items` must be a non-empty array of { id, order }.", 400));
      }
      await prisma.$transaction(items.map((item) => model.update({ where: { id: item.id }, data: { order: item.order } })));
      res.status(200).json({ status: "success", message: `${name} order updated.` });
    });
  }

  if (bulkDeletable) {
    handlers.bulkDelete = catchAsync(async (req, res, next) => {
      const { ids } = req.body;
      if (!Array.isArray(ids) || !ids.length) {
        return next(new AppError("`ids` must be a non-empty array.", 400));
      }
      const result = softDelete
        ? await model.updateMany({ where: { id: { in: ids } }, data: { deletedAt: new Date() } })
        : await model.deleteMany({ where: { id: { in: ids } } });
      writeAuditLog(contextFromRequest(req), "BULK_DELETE", name, {
        summary: `Bulk deleted ${result.count} item(s)`,
        metadata: { ids, count: result.count },
      });
      res.status(200).json({ status: "success", message: `${result.count} ${name.toLowerCase()}(s) deleted.`, count: result.count });
    });
  }

  if (exportable) {
    handlers.exportCsv = catchAsync(async (req, res) => {
      const where = buildWhere(req.query);
      const orderBy = buildOrderBy(req.query);
      const rows = await model.findMany({ where, include, orderBy });

      const fields = exportFields || Object.keys(rows[0] || {});
      const header = fields.map((f) => (typeof f === "string" ? f : f.label)).join(",");
      const lines = rows.map((row) =>
        fields.map((f) => csvCell(typeof f === "string" ? row[f] : f.value(row))).join(",")
      );

      const filename = `${name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}.csv`;
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.status(200).send([header, ...lines].join("\r\n"));
    });
  }

  return handlers;
}

/**
 * For true single-row config models (ContactInfo, WebsiteSettings,
 * SiteStatistic, SeoSettings, AboutContent): GET always returns the one row
 * (creating it from `defaults` on first access), PUT upserts it. No
 * list/delete/status/search — there is never more than one row.
 */
function createSingletonController(model, defaults = {}, options = {}) {
  const { imageFields = [] } = options;

  async function getOrCreate() {
    const existing = await model.findFirst();
    if (existing) return existing;
    return model.create({ data: defaults });
  }

  const get = catchAsync(async (req, res) => {
    const record = await getOrCreate();
    res.status(200).json({ status: "success", data: record });
  });

  const update = catchAsync(async (req, res) => {
    const record = await getOrCreate();
    const updated = await model.update({ where: { id: record.id }, data: req.body });
    cleanupImageFields(imageFields, record, req.body).catch(() => {});
    res.status(200).json({ status: "success", data: updated });
  });

  return { get, update };
}

module.exports = { createCrudController, createSingletonController };
