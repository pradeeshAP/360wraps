const { z } = require("zod");
const { publishStatus } = require("./content.schema");

const LEAD_STATUSES = ["NEW", "CONTACTED", "CONVERTED", "LOST", "CLOSED"];

const leadCreate = z.object({
  name: z.string().trim().min(1, "Name is required.").max(120, "Name is too long."),
  email: z.string().trim().email("A valid email is required.").max(254, "Email is too long."),
  phone: z.string().trim().min(1, "Phone is required.").max(30, "Phone is too long."),
  message: z.string().trim().min(1, "Message is required.").max(5000, "Message is too long."),
  vehicleType: z.enum(["BIKE", "CAR"]).optional(),
  serviceInterest: z.string().trim().max(200, "Service interest is too long.").optional(),
  source: z.string().trim().max(200, "Source is too long.").optional(),
  status: z.enum(LEAD_STATUSES).optional(),
  assignedToId: z.string().uuid().optional().nullable(),
});
const leadUpdate = leadCreate.partial();

// Used on the public, unauthenticated POST /leads route — `status` and
// `assignedToId` must never be settable by an anonymous form submitter
// (mass-assignment: a bot could otherwise pre-mark itself CONVERTED or
// pre-assign itself to a specific admin). The admin-authenticated PATCH
// route still uses the full leadUpdate schema above, where those fields
// are legitimate.
const leadPublicCreate = leadCreate.omit({ status: true, assignedToId: true });

const leadBulkDelete = z.object({
  ids: z.array(z.string().uuid()).min(1, "`ids` must be a non-empty array."),
});

const leadActivityCreate = z.object({
  type: z.enum(["NOTE", "EMAIL", "CALL"], { message: "Type must be NOTE, EMAIL, or CALL." }),
  content: z.string().trim().min(1, "Content is required.").max(5000, "Content is too long."),
  metadata: z.record(z.string(), z.any()).optional(),
});

const enquiryCreate = z.object({
  name: z.string().trim().min(1, "Name is required.").max(120, "Name is too long."),
  email: z.string().trim().email("A valid email is required.").max(254, "Email is too long."),
  phone: z.string().trim().min(1, "Phone is required.").max(30, "Phone is too long."),
  subject: z.string().trim().max(200, "Subject is too long.").optional(),
  message: z.string().trim().min(1, "Message is required.").max(5000, "Message is too long."),
  status: z.enum(["PENDING", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
  serviceId: z.string().uuid().optional().nullable(),
});
const enquiryUpdate = enquiryCreate.partial();

// Public POST /enquiries — same mass-assignment concern as leadPublicCreate.
const enquiryPublicCreate = enquiryCreate.omit({ status: true });

const appointmentCreate = z.object({
  name: z.string().trim().min(1, "Name is required.").max(120, "Name is too long."),
  email: z.string().trim().email("A valid email is required.").max(254, "Email is too long."),
  phone: z.string().trim().min(1, "Phone is required.").max(30, "Phone is too long."),
  vehicleType: z.enum(["BIKE", "CAR"]).optional(),
  preferredDate: z.coerce.date({ message: "A valid preferredDate is required." }),
  preferredTime: z.string().trim().max(50, "Preferred time is too long.").optional(),
  notes: z.string().trim().max(5000, "Notes are too long.").optional(),
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"]).optional(),
  serviceId: z.string().uuid().optional().nullable(),
});
const appointmentUpdate = appointmentCreate.partial();

// Public POST /appointments — same mass-assignment concern as leadPublicCreate.
const appointmentPublicCreate = appointmentCreate.omit({ status: true });

const offerCreate = z.object({
  title: z.string().trim().min(1, "Title is required."),
  description: z.string().trim().optional(),
  image: z.string().trim().optional().nullable(),
  code: z.string().trim().optional(),
  discountPercent: z.coerce.number().int().min(0).max(100).optional(),
  discountAmount: z.coerce.number().int().nonnegative().optional(),
  validFrom: z.coerce.date().optional(),
  validTo: z.coerce.date().optional(),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const offerUpdate = offerCreate.partial();

module.exports = {
  leadCreate,
  leadPublicCreate,
  leadUpdate,
  leadBulkDelete,
  leadActivityCreate,
  enquiryCreate,
  enquiryPublicCreate,
  enquiryUpdate,
  appointmentCreate,
  appointmentPublicCreate,
  appointmentUpdate,
  offerCreate,
  offerUpdate,
};
