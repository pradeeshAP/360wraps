const prisma = require("../config/prisma");

/**
 * Every Enquiry/Appointment submission rolls up into a Lead — this is what
 * makes Lead the single CRM record for a prospect regardless of which form
 * they came through. Matches by email (case-insensitive); creates a new
 * Lead only if none exists yet. Called from enquiry.controller.js and
 * appointment.controller.js on every `create`, whether the submission came
 * from the public site or was logged by an admin.
 */
async function findOrCreateLeadForSubmission({ name, email, phone, message, vehicleType, source }) {
  const existing = await prisma.lead.findFirst({
    where: { email: { equals: email, mode: "insensitive" }, deletedAt: null },
    orderBy: { createdAt: "desc" },
  });
  if (existing) return existing;

  return prisma.lead.create({
    data: {
      name,
      email,
      phone,
      message: message || `New ${source || "website"} submission.`,
      vehicleType: vehicleType || undefined,
      source,
    },
  });
}

module.exports = { findOrCreateLeadForSubmission };
