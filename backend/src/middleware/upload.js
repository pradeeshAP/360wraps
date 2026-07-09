const multer = require("multer");
const AppError = require("../utils/AppError");
const { isValidImageBuffer } = require("../utils/fileSignature");

// Memory storage — files are kept as a buffer in req.file(s).buffer and
// streamed straight to Cloudinary by the controller, never written to disk.
const storage = multer.memoryStorage();

function imageFileFilter(req, file, cb) {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new AppError("Only image files are allowed.", 400));
  }
}

const upload = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

/**
 * Must run *after* an upload.single()/upload.array() call — fileFilter only
 * sees the client-supplied mimetype header (spoofable; the file buffer
 * isn't assembled yet at that point in multer's pipeline). This checks the
 * real bytes of every uploaded file against known image signatures, so a
 * renamed/relabeled non-image file is rejected regardless of what its
 * mimetype claimed.
 */
function validateImageContent(req, res, next) {
  const files = req.files || (req.file ? [req.file] : []);
  const invalid = files.find((f) => !isValidImageBuffer(f.buffer));
  if (invalid) {
    return next(new AppError(`"${invalid.originalname}" is not a valid image file.`, 400));
  }
  next();
}

module.exports = upload;
module.exports.validateImageContent = validateImageContent;
