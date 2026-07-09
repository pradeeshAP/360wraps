const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const { hashPassword } = require("../utils/password");
const { sanitizeAdmin } = require("../services/auth.service");

const list = catchAsync(async (req, res) => {
  const admins = await prisma.admin.findMany({ orderBy: { createdAt: "asc" } });
  res.status(200).json({ status: "success", count: admins.length, data: admins.map(sanitizeAdmin) });
});

/**
 * Minimal active-admin roster for "assign to" dropdowns (e.g. Lead
 * assignment) — any authenticated admin can see who their teammates are,
 * unlike the full admin-management list above which is SUPER_ADMIN-only.
 */
const listAssignable = catchAsync(async (req, res) => {
  const admins = await prisma.admin.findMany({
    where: { isActive: true },
    select: { id: true, name: true, role: true },
    orderBy: { name: "asc" },
  });
  res.status(200).json({ status: "success", count: admins.length, data: admins });
});

const create = catchAsync(async (req, res) => {
  const { name, email, password, role } = req.body;
  const hashed = await hashPassword(password);
  const admin = await prisma.admin.create({
    data: { name, email, password: hashed, role: role || "ADMIN" },
  });
  res.status(201).json({ status: "success", data: sanitizeAdmin(admin) });
});

const update = catchAsync(async (req, res, next) => {
  const existing = await prisma.admin.findUnique({ where: { id: req.params.id } });
  if (!existing) return next(new AppError("Admin not found.", 404));

  if (existing.id === req.admin.id && req.body.isActive === false) {
    return next(new AppError("You cannot deactivate your own account.", 400));
  }
  if (existing.id === req.admin.id && req.body.role && req.body.role !== existing.role) {
    return next(new AppError("You cannot change your own role.", 400));
  }

  const admin = await prisma.admin.update({ where: { id: req.params.id }, data: req.body });
  res.status(200).json({ status: "success", data: sanitizeAdmin(admin) });
});

const deactivate = catchAsync(async (req, res, next) => {
  const existing = await prisma.admin.findUnique({ where: { id: req.params.id } });
  if (!existing) return next(new AppError("Admin not found.", 404));
  if (existing.id === req.admin.id) {
    return next(new AppError("You cannot deactivate your own account.", 400));
  }

  await prisma.admin.update({ where: { id: req.params.id }, data: { isActive: false } });
  await prisma.refreshToken.updateMany({ where: { adminId: req.params.id, revokedAt: null }, data: { revokedAt: new Date() } });
  res.status(200).json({ status: "success", message: "Admin deactivated." });
});

module.exports = { list, listAssignable, create, update, deactivate };
