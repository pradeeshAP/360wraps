const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const cloudinaryService = require("../utils/cloudinaryService");

const uploadImage = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError("No image file was provided. Attach it under the 'image' field.", 400));
  }

  if (!cloudinaryService.isConfigured()) {
    return next(new AppError("Image upload is not available — Cloudinary credentials are not configured on the server.", 503));
  }

  const folder = req.query.folder || undefined;

  let uploaded;
  try {
    uploaded = await cloudinaryService.uploadBuffer(req.file.buffer, req.file.mimetype, folder);
  } catch (err) {
    return next(new AppError(`Image upload failed: ${err.message || "the image service is temporarily unavailable"}.`, 502));
  }

  // "Replace" support: if the caller already knows which asset this one is
  // replacing (the admin form passes the field's previous value), clean it
  // up now rather than leaving an orphaned asset in Cloudinary. This is a
  // best-effort step — it never fails the upload itself.
  if (req.body && req.body.previousUrl) {
    await cloudinaryService.cleanupReplacedImage(req.body.previousUrl, uploaded.url);
  }

  res.status(201).json({
    status: "success",
    data: {
      url: uploaded.url,
      publicId: uploaded.publicId,
      width: uploaded.width,
      height: uploaded.height,
      format: uploaded.format,
      bytes: uploaded.bytes,
      srcset: cloudinaryService.buildSrcset(uploaded.url),
    },
  });
});

const deleteImage = catchAsync(async (req, res, next) => {
  const target = (req.body && (req.body.url || req.body.publicId)) || req.query.url || req.query.publicId;
  if (!target) {
    return next(new AppError("Provide a `url` or `publicId` to delete.", 400));
  }

  if (!cloudinaryService.isConfigured()) {
    return next(new AppError("Image deletion is not available — Cloudinary credentials are not configured on the server.", 503));
  }

  const outcome = await cloudinaryService.deleteAsset(target);
  res.status(200).json({ status: "success", data: outcome });
});

module.exports = { uploadImage, deleteImage };
