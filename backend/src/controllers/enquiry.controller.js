const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");
const catchAsync = require("../utils/catchAsync");
const { findOrCreateLeadForSubmission } = require("../utils/leadLinking");

const ENQUIRY_INCLUDE = {
  service: { select: { id: true, name: true } },
  lead: { select: { id: true, name: true, status: true } },
};

const controller = createCrudController(prisma.enquiry, {
  name: "Enquiry",
  searchFields: ["name", "email", "phone", "subject"],
  filterFields: ["status", "serviceId"],
  defaultOrderBy: { createdAt: "desc" },
  include: ENQUIRY_INCLUDE,
});

controller.create = catchAsync(async (req, res) => {
  const lead = await findOrCreateLeadForSubmission({
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
    message: req.body.subject ? `${req.body.subject}: ${req.body.message}` : req.body.message,
    source: "enquiry-form",
  });

  const record = await prisma.enquiry.create({
    data: { ...req.body, leadId: lead.id },
    include: ENQUIRY_INCLUDE,
  });
  res.status(201).json({ status: "success", data: record });
});

module.exports = controller;
