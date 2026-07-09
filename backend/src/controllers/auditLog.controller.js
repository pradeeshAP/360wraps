const prisma = require("../config/prisma");
const catchAsync = require("../utils/catchAsync");

// Read-only by design — an audit trail that could be edited or deleted
// through the same API it audits isn't a trustworthy audit trail. No
// create/update/delete handlers exist here at all (rows are written
// exclusively by utils/auditLog.js, server-side, never via a client request).

const list = catchAsync(async (req, res) => {
  const where = {};
  if (req.query.action) where.action = req.query.action;
  if (req.query.resource) where.resource = req.query.resource;
  if (req.query.adminId) where.adminId = req.query.adminId;
  if (req.query.search) {
    where.OR = [
      { resource: { contains: req.query.search, mode: "insensitive" } },
      { summary: { contains: req.query.search, mode: "insensitive" } },
      { adminEmail: { contains: req.query.search, mode: "insensitive" } },
    ];
  }

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limitRaw = parseInt(req.query.limit, 10);
  const limit = Math.min(Number.isFinite(limitRaw) && limitRaw > 0 ? limitRaw : 50, 100);

  const [data, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ]);

  res.status(200).json({ status: "success", count: data.length, total, page, pages: Math.ceil(total / limit), data });
});

module.exports = { list };
