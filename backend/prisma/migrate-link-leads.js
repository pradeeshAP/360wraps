/**
 * One-time, idempotent backfill: links every pre-existing Enquiry/Appointment
 * row (created before automatic Lead-linking shipped) to a Lead, matching by
 * email — creating a new Lead only if no match exists. Safe to re-run; only
 * rows with `leadId: null` are touched.
 *
 * Usage: node prisma/migrate-link-leads.js
 */
require("dotenv").config();
const prisma = require("../src/config/prisma");

async function findOrCreateLead({ name, email, phone, message, vehicleType, source }) {
  const existing = await prisma.lead.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
    orderBy: { createdAt: "desc" },
  });
  if (existing) return existing;
  return prisma.lead.create({
    data: { name, email, phone, message, vehicleType: vehicleType || undefined, source },
  });
}

async function linkEnquiries() {
  const rows = await prisma.enquiry.findMany({ where: { leadId: null } });
  let linked = 0;
  for (const row of rows) {
    const lead = await findOrCreateLead({
      name: row.name,
      email: row.email,
      phone: row.phone,
      message: row.subject ? `${row.subject}: ${row.message}` : row.message,
      source: "enquiry-form",
    });
    await prisma.enquiry.update({ where: { id: row.id }, data: { leadId: lead.id } });
    linked++;
  }
  console.log(`Enquiries linked: ${linked}`);
}

async function linkAppointments() {
  const rows = await prisma.appointment.findMany({ where: { leadId: null } });
  let linked = 0;
  for (const row of rows) {
    const lead = await findOrCreateLead({
      name: row.name,
      email: row.email,
      phone: row.phone,
      message: row.notes || `Appointment requested for ${row.preferredDate.toLocaleDateString()}.`,
      vehicleType: row.vehicleType,
      source: "appointment-form",
    });
    await prisma.appointment.update({ where: { id: row.id }, data: { leadId: lead.id } });
    linked++;
  }
  console.log(`Appointments linked: ${linked}`);
}

async function run() {
  await linkEnquiries();
  await linkAppointments();

  const remaining = await prisma.enquiry.count({ where: { leadId: null } });
  const remainingAppt = await prisma.appointment.count({ where: { leadId: null } });
  console.log(`\nStill unlinked — enquiries: ${remaining}, appointments: ${remainingAppt} (should both be 0).`);
}

run()
  .catch((err) => {
    console.error("Backfill failed:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
