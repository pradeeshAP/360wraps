const { z } = require("zod");

const adminCreateSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  email: z.string().trim().toLowerCase().email("A valid email is required."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  role: z.enum(["SUPER_ADMIN", "ADMIN"]).optional(),
});

const adminUpdateSchema = z.object({
  name: z.string().trim().min(1).optional(),
  role: z.enum(["SUPER_ADMIN", "ADMIN"]).optional(),
  isActive: z.coerce.boolean().optional(),
});

module.exports = { adminCreateSchema, adminUpdateSchema };
