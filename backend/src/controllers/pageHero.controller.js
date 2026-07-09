const prisma = require("../config/prisma");
const cloudinaryService = require("../utils/cloudinaryService");
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/AppError");

const VALID_PAGES = ["bike", "car", "about"];

const getOne = catchAsync(async (req, res, next) => {
  const { page } = req.params;
  if (!VALID_PAGES.includes(page)) return next(new AppError("Invalid page name", 400));
  const hero = await prisma.pageHero.findUnique({ where: { page } });
  res.status(200).json({ status: "success", data: hero || { page, image: null } });
});

const update = catchAsync(async (req, res, next) => {
  const { page } = req.params;
  if (!VALID_PAGES.includes(page)) return next(new AppError("Invalid page name", 400));

  const existing = await prisma.pageHero.findUnique({ where: { page } });
  if (existing?.image) {
    cloudinaryService.cleanupReplacedImage(existing.image, req.body.image ?? null).catch(() => {});
  }

  const hero = await prisma.pageHero.upsert({
    where: { page },
    create: { page, image: req.body.image ?? null },
    update: { image: req.body.image ?? null },
  });

  res.status(200).json({ status: "success", data: hero });
});

module.exports = { getOne, update };
