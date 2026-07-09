const cloudinary = require("../config/cloudinary");
const logger = require("./logger");

function isConfigured() {
  return Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

function isCloudinaryUrl(value) {
  return typeof value === "string" && value.includes("res.cloudinary.com");
}

/**
 * Pulls the public_id back out of a delivery URL — e.g.
 * ".../upload/f_auto,q_auto/v1700000000/360wraps/services/abc123.jpg"
 * -> "360wraps/services/abc123". Works whether or not a transformation
 * segment is present. This is the only place public_id is ever derived;
 * we deliberately don't store it as its own DB column (the brief calls
 * for "only URLs" in Postgres) — it's always recoverable from the URL.
 */
function extractPublicId(url) {
  if (!isCloudinaryUrl(url)) return null;
  const match = url.match(/\/upload\/(?:.*?\/)?v\d+\/(.+?)\.[a-zA-Z0-9]+(?:\?.*)?$/);
  return match ? match[1] : null;
}

/**
 * Inserts Cloudinary's auto-format/auto-quality flags into a delivery URL
 * so every stored URL serves WebP/AVIF (whichever the requesting browser
 * supports) at an automatically chosen compression level, with no extra
 * stored variants and no client-side change required — this is what
 * "optimization"/"WebP generation"/"compression" reduce to for a single
 * flat URL-per-image data model.
 */
function withAutoDelivery(url) {
  if (!isCloudinaryUrl(url) || url.includes("/f_auto,q_auto/")) return url;
  return url.replace("/upload/", "/upload/f_auto,q_auto/");
}

/**
 * Builds a `srcset`-ready set of resized variants of an already-uploaded
 * image purely by URL string manipulation — Cloudinary renders and caches
 * each width on first request, so this needs no extra storage and no
 * extra upload-time work. Returns null for non-Cloudinary URLs (e.g. the
 * legacy static `/images/**` paths still present until migrated).
 */
function buildSrcset(url, widths = [400, 800, 1200, 1600]) {
  if (!isCloudinaryUrl(url)) return null;
  return widths.map((w) => `${buildVariant(url, w)} ${w}w`).join(", ");
}

/**
 * A single resized/optimized variant — for contexts that need one URL, not
 * a srcset. Stored URLs already carry an `f_auto,q_auto/` segment (from
 * `withAutoDelivery`), so this replaces that segment in place rather than
 * prepending a second one — chaining two transformation segments would
 * still render correctly but burns an extra, redundant Cloudinary
 * transformation on every request.
 */
function buildVariant(url, width) {
  if (!isCloudinaryUrl(url)) return url;
  if (url.includes("/upload/f_auto,q_auto/")) {
    return url.replace("/upload/f_auto,q_auto/", `/upload/f_auto,q_auto,w_${width},c_limit/`);
  }
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width},c_limit/`);
}

/**
 * Uploads an image buffer to Cloudinary under 360wraps/<folder>, capping
 * the stored original at 2000px on its longest side (automatic resizing —
 * nobody needs a 12MP phone photo served at full resolution) and baking
 * in auto-format/auto-quality delivery. Throws a plain Error on failure;
 * callers are expected to wrap this in their own AppError translation so
 * the HTTP-layer concern stays out of this module.
 */
async function uploadBuffer(buffer, mimetype, folder) {
  if (!isConfigured()) {
    throw new Error("CLOUDINARY_NOT_CONFIGURED");
  }

  const dataUri = `data:${mimetype};base64,${buffer.toString("base64")}`;
  const result = await cloudinary.uploader.upload(dataUri, {
    folder: folder ? `360wraps/${folder}` : "360wraps",
    transformation: [{ width: 2000, height: 2000, crop: "limit" }],
    resource_type: "image",
  });

  return {
    url: withAutoDelivery(result.secure_url),
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  };
}

/**
 * Deletes one asset by URL or public_id. Cloudinary's own "not found"
 * result is treated as success (the asset is already gone, which is the
 * caller's desired end state) — only genuine API/network failures are
 * logged and swallowed, since a failed cleanup should never block the
 * database write that triggered it (e.g. a record update that replaced
 * an image shouldn't fail just because the old asset's cleanup hiccuped).
 */
async function deleteAsset(urlOrPublicId) {
  if (!isConfigured() || !urlOrPublicId) return { skipped: true };

  const publicId = isCloudinaryUrl(urlOrPublicId) ? extractPublicId(urlOrPublicId) : urlOrPublicId;
  if (!publicId) return { skipped: true };

  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return { skipped: false, result: result.result };
  } catch (err) {
    logger.warn(`[cloudinary] Failed to delete asset "${publicId}": ${err.message}`);
    return { skipped: false, error: err.message };
  }
}

/**
 * Best-effort cleanup helper for the "replace" flow: given the previous
 * and next value of an image field, deletes the previous Cloudinary
 * asset if the value actually changed and was a Cloudinary URL. Never
 * throws — a cleanup failure is logged, not propagated, so it can be
 * called fire-and-forget from crudFactory without affecting the response.
 */
async function cleanupReplacedImage(previousValue, nextValue) {
  if (!previousValue || previousValue === nextValue || !isCloudinaryUrl(previousValue)) return;
  await deleteAsset(previousValue);
}

module.exports = {
  isConfigured,
  isCloudinaryUrl,
  extractPublicId,
  withAutoDelivery,
  buildSrcset,
  buildVariant,
  uploadBuffer,
  deleteAsset,
  cleanupReplacedImage,
};
