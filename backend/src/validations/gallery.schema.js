const { z } = require("zod");
const { slug, publishStatus } = require("./content.schema");

const galleryCategoryCreate = z.object({
  name: z.string().trim().min(1, "Name is required."),
  slug,
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const galleryCategoryUpdate = galleryCategoryCreate.partial();

const galleryCreate = z
  .object({
    title: z.string().trim().min(1, "Title is required."),
    description: z.string().trim().optional().nullable(),
    afterImage: z.string().trim().min(1, "After image is required."),
    beforeImage: z.string().trim().optional().nullable(),
    type: z.enum(["BIKE", "CAR"], { message: "Type must be BIKE or CAR." }),
    isFeatured: z.coerce.boolean().optional(),
    status: publishStatus,
    order: z.coerce.number().int().optional(),
    categoryId: z.string().uuid().optional().nullable(),
    bikeBrandId: z.string().uuid().optional().nullable(),
    bikeModelId: z.string().uuid().optional().nullable(),
    carBrandId: z.string().uuid().optional().nullable(),
    carModelId: z.string().uuid().optional().nullable(),
  })
  .refine((data) => data.type !== "CAR" || (!data.bikeBrandId && !data.bikeModelId), {
    message: "A CAR gallery item cannot reference a bike brand/model.",
    path: ["bikeBrandId"],
  })
  .refine((data) => data.type !== "BIKE" || (!data.carBrandId && !data.carModelId), {
    message: "A BIKE gallery item cannot reference a car brand/model.",
    path: ["carBrandId"],
  });

const galleryUpdate = z
  .object({
    title: z.string().trim().min(1).optional(),
    description: z.string().trim().optional().nullable(),
    afterImage: z.string().trim().min(1).optional(),
    beforeImage: z.string().trim().optional().nullable(),
    type: z.enum(["BIKE", "CAR"]).optional(),
    isFeatured: z.coerce.boolean().optional(),
    status: publishStatus,
    order: z.coerce.number().int().optional(),
    categoryId: z.string().uuid().optional().nullable(),
    bikeBrandId: z.string().uuid().optional().nullable(),
    bikeModelId: z.string().uuid().optional().nullable(),
    carBrandId: z.string().uuid().optional().nullable(),
    carModelId: z.string().uuid().optional().nullable(),
  })
  .refine((data) => data.type !== "CAR" || (!data.bikeBrandId && !data.bikeModelId), {
    message: "A CAR gallery item cannot reference a bike brand/model.",
    path: ["bikeBrandId"],
  })
  .refine((data) => data.type !== "BIKE" || (!data.carBrandId && !data.carModelId), {
    message: "A BIKE gallery item cannot reference a car brand/model.",
    path: ["carBrandId"],
  });

const galleryBulkDelete = z.object({
  ids: z.array(z.string().uuid()).min(1, "`ids` must be a non-empty array."),
});

module.exports = { galleryCategoryCreate, galleryCategoryUpdate, galleryCreate, galleryUpdate, galleryBulkDelete };
