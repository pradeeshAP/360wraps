const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");
const catchAsync = require("../utils/catchAsync");
const { findOrCreateLeadForSubmission } = require("../utils/leadLinking");

const APPOINTMENT_INCLUDE = {
  service: { select: { id: true, name: true } },
  lead: { select: { id: true, name: true, status: true } },
};

const controller = createCrudController(prisma.appointment, {
  name: "Appointment",
  searchFields: ["name", "email", "phone"],
  filterFields: ["status", "serviceId", "vehicleType"],
  defaultOrderBy: { preferredDate: "asc" },
  include: APPOINTMENT_INCLUDE,
});

controller.create = catchAsync(async (req, res) => {
  const lead = await findOrCreateLeadForSubmission({
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
    message: req.body.notes || `Appointment requested for ${new Date(req.body.preferredDate).toLocaleDateString()}.`,
    vehicleType: req.body.vehicleType,
    source: "appointment-form",
  });

  const record = await prisma.appointment.create({
    data: { ...req.body, leadId: lead.id },
    include: APPOINTMENT_INCLUDE,
  });
  res.status(201).json({ status: "success", data: record });
});

module.exports = controller;
