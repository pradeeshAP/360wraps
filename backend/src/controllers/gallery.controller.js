const prisma = require("../config/prisma");
const { createCrudController } = require("../utils/crudFactory");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");
const cloudinaryService = require("../utils/cloudinaryService");

const controller = createCrudController(prisma.gallery, {
  name: "Gallery image",
  searchFields: ["title", "description"],
  filterFields: ["type", "categoryId", "bikeBrandId", "bikeModelId", "carBrandId", "carModelId"],
  sortableFields: ["order", "createdAt"],
  reorderable: true,
  // Neither the public gallery page nor the admin gallery manager reads
  // anything off the nested `category` object beyond its name — both
  // resolve category options from the separate /gallery-categories list
  // instead. The full row (status/order/timestamps/etc.) was dead weight
  // on every single gallery item in every response.
  include: {
    category: { select: { id: true, name: true, slug: true } },
    bikeBrand: { select: { id: true, name: true, slug: true } },
    bikeModel: { select: { id: true, name: true, slug: true } },
    carBrand: { select: { id: true, name: true, slug: true } },
    carModel: { select: { id: true, name: true, slug: true } },
  },
  imageFields: ["afterImage", "beforeImage"],
  bulkDeletable: true,
});

/**
 * POST /gallery-images/bulk-upload — multipart `images[]` + shared metadata
 * (type, categoryId, the relevant <type>BrandId/<type>ModelId, status,
 * isFeatured, titlePrefix). Every file gets its own Cloudinary upload + its
 * own Gallery row; one bad file doesn't abort the rest — failures are
 * reported alongside the created rows.
 */
controller.bulkUpload = catchAsync(async (req, res, next) => {
  if (!req.files || !req.files.length) {
    return next(new AppError("No image files were provided. Attach them under the 'images' field.", 400));
  }
  if (!cloudinaryService.isConfigured()) {
    return next(new AppError("Image upload is not available — Cloudinary credentials are not configured on the server.", 503));
  }

  const { type, categoryId, bikeBrandId, bikeModelId, carBrandId, carModelId, status, isFeatured, titlePrefix } = req.body;
  if (type !== "BIKE" && type !== "CAR") {
    return next(new AppError("`type` must be BIKE or CAR.", 400));
  }

  const lastItem = await prisma.gallery.findFirst({ orderBy: { order: "desc" }, select: { order: true } });
  let nextOrder = (lastItem ? lastItem.order : 0) + 1;

  const created = [];
  const failed = [];
  for (let i = 0; i < req.files.length; i++) {
    const file = req.files[i];
    try {
      const uploaded = await cloudinaryService.uploadBuffer(file.buffer, file.mimetype, "gallery");
      const record = await prisma.gallery.create({
        data: {
          title: titlePrefix ? `${titlePrefix} ${i + 1}` : "Untitled",
          afterImage: uploaded.url,
          type,
          categoryId: categoryId || undefined,
          bikeBrandId: type === "BIKE" ? bikeBrandId || undefined : undefined,
          bikeModelId: type === "BIKE" ? bikeModelId || undefined : undefined,
          carBrandId: type === "CAR" ? carBrandId || undefined : undefined,
          carModelId: type === "CAR" ? carModelId || undefined : undefined,
          status: status === "DRAFT" ? "DRAFT" : "PUBLISHED",
          isFeatured: isFeatured === "true" || isFeatured === true,
          order: nextOrder++,
        },
      });
      created.push(record);
    } catch (err) {
      failed.push({ filename: file.originalname, error: err.message });
    }
  }

  res.status(created.length ? 201 : 502).json({
    status: created.length ? "success" : "fail",
    message: `${created.length} of ${req.files.length} image(s) uploaded.`,
    data: created,
    failed,
  });
});

module.exports = controller;
