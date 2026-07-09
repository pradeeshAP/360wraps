const { z } = require("zod");
const { slug, publishStatus } = require("./content.schema");

const bikeBrandCreate = z.object({
  name: z.string().trim().min(1, "Name is required."),
  slug,
  logo: z.string().trim().min(1, "Logo is required."),
  banner: z.string().trim().optional().nullable(),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const bikeBrandUpdate = bikeBrandCreate.partial();

const bikeModelCreate = z.object({
  name: z.string().trim().min(1, "Name is required."),
  slug,
  image: z.string().trim().optional().nullable(),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
  bikeBrandId: z.string().uuid("A valid bikeBrandId is required."),
});
const bikeModelUpdate = bikeModelCreate.partial();

const carBrandCreate = z.object({
  name: z.string().trim().min(1, "Name is required."),
  slug,
  logo: z.string().trim().min(1, "Logo is required."),
  banner: z.string().trim().optional().nullable(),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const carBrandUpdate = carBrandCreate.partial();

const carModelCreate = z.object({
  name: z.string().trim().min(1, "Name is required."),
  slug,
  image: z.string().trim().optional().nullable(),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
  carBrandId: z.string().uuid("A valid carBrandId is required."),
});
const carModelUpdate = carModelCreate.partial();

module.exports = { bikeBrandCreate, bikeBrandUpdate, bikeModelCreate, bikeModelUpdate, carBrandCreate, carBrandUpdate, carModelCreate, carModelUpdate };
