const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

const LEAD_INCLUDE = { assignedTo: { select: { id: true, name: true } } };

const controller = createCrudController(prisma.lead, {
  name: "Lead",
  searchFields: ["name", "email", "phone"],
  filterFields: ["status", "vehicleType", "assignedToId", "source"],
  defaultOrderBy: { createdAt: "desc" },
  include: LEAD_INCLUDE,
  bulkDeletable: true,
  exportable: true,
  exportFields: [
    "name",
    "email",
    "phone",
    { label: "vehicleType", value: (r) => r.vehicleType || "" },
    { label: "serviceInterest", value: (r) => r.serviceInterest || "" },
    { label: "source", value: (r) => r.source || "" },
    { label: "status", value: (r) => r.status },
    { label: "assignedTo", value: (r) => r.assignedTo?.name || "" },
    "message",
    { label: "createdAt", value: (r) => r.createdAt },
  ],
});

/**
 * Custom update (rather than the generic factory one) so a status or
 * assignment change writes a LeadActivity row — that's what makes the
 * per-lead timeline and the CRM-wide "recent activity" feed show pipeline
 * movement, not just whatever an admin typed into a note.
 */
controller.update = catchAsync(async (req, res, next) => {
  const existing = await prisma.lead.findUnique({ where: { id: req.params.id } });
  if (!existing) return next(new AppError("Lead not found.", 404));

  const activities = [];
  if (req.body.status && req.body.status !== existing.status) {
    activities.push({
      type: "STATUS_CHANGE",
      content: `Status changed from ${existing.status} to ${req.body.status}.`,
      metadata: { from: existing.status, to: req.body.status },
    });
  }
  if (req.body.assignedToId !== undefined && req.body.assignedToId !== existing.assignedToId) {
    const newAssignee = req.body.assignedToId
      ? await prisma.admin.findUnique({ where: { id: req.body.assignedToId }, select: { name: true } })
      : null;
    activities.push({
      type: "ASSIGNMENT",
      content: newAssignee ? `Assigned to ${newAssignee.name}.` : "Unassigned.",
      metadata: { assignedToId: req.body.assignedToId || null },
    });
  }

  const record = await prisma.lead.update({ where: { id: req.params.id }, data: req.body, include: LEAD_INCLUDE });

  if (activities.length) {
    await prisma.leadActivity.createMany({
      data: activities.map((a) => ({ ...a, leadId: req.params.id, createdById: req.admin.id })),
    });
  }

  res.status(200).json({ status: "success", data: record });
});

/** Dashboard statistics for the CRM hub (admin/leads.html). */
controller.stats = catchAsync(async (req, res) => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

  const [total, byStatusRaw, newToday, newThisWeek, totalEnquiries, upcomingAppointments] = await Promise.all([
    prisma.lead.count({ where: { deletedAt: null } }),
    prisma.lead.groupBy({ by: ["status"], where: { deletedAt: null }, _count: { _all: true } }),
    prisma.lead.count({ where: { deletedAt: null, createdAt: { gte: startOfToday } } }),
    prisma.lead.count({ where: { deletedAt: null, createdAt: { gte: startOfWeek } } }),
    prisma.enquiry.count({ where: { deletedAt: null } }),
    prisma.appointment.count({ where: { deletedAt: null, status: { in: ["PENDING", "CONFIRMED"] }, preferredDate: { gte: now } } }),
  ]);

  const byStatus = Object.fromEntries(byStatusRaw.map((r) => [r.status, r._count._all]));
  const converted = byStatus.CONVERTED || 0;
  const conversionRate = total ? Math.round((converted / total) * 1000) / 10 : 0;

  res.status(200).json({
    status: "success",
    data: { total, byStatus, newToday, newThisWeek, conversionRate, totalEnquiries, upcomingAppointments },
  });
});

/** CRM-wide "recent activity" feed — latest timeline entries across every lead. */
controller.recentActivity = catchAsync(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
  const activities = await prisma.leadActivity.findMany({
    take: limit,
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: { select: { id: true, name: true } },
      lead: { select: { id: true, name: true, email: true } },
    },
  });
  res.status(200).json({ status: "success", count: activities.length, data: activities });
});

/** Per-lead timeline: notes/email/call logs plus system-generated status/assignment changes. */
controller.listActivities = catchAsync(async (req, res, next) => {
  const lead = await prisma.lead.findUnique({ where: { id: req.params.id } });
  if (!lead) return next(new AppError("Lead not found.", 404));

  const activities = await prisma.leadActivity.findMany({
    where: { leadId: req.params.id },
    include: { createdBy: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.status(200).json({ status: "success", count: activities.length, data: activities });
});

/** Admin manually logs a note/email/call against a lead. */
controller.createActivity = catchAsync(async (req, res, next) => {
  const lead = await prisma.lead.findUnique({ where: { id: req.params.id } });
  if (!lead) return next(new AppError("Lead not found.", 404));

  const activity = await prisma.leadActivity.create({
    data: {
      leadId: req.params.id,
      type: req.body.type,
      content: req.body.content,
      metadata: req.body.metadata,
      createdById: req.admin.id,
    },
    include: { createdBy: { select: { id: true, name: true } } },
  });
  res.status(201).json({ status: "success", data: activity });
});

controller.deleteActivity = catchAsync(async (req, res, next) => {
  const activity = await prisma.leadActivity.findUnique({ where: { id: req.params.activityId } });
  if (!activity || activity.leadId !== req.params.id) {
    return next(new AppError("Activity not found.", 404));
  }
  await prisma.leadActivity.delete({ where: { id: req.params.activityId } });
  res.status(200).json({ status: "success", message: "Activity deleted." });
});

module.exports = controller;
