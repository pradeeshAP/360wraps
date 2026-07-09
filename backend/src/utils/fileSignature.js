// Known magic-byte signatures for the image formats this app actually
// accepts. `file.mimetype` (used by multer's fileFilter) is just an HTTP
// header the client sets — trivially spoofed by renaming a malicious file
// or hand-crafting the multipart request, and fileFilter only sees that
// header anyway since the buffer isn't assembled yet at that point in
// multer's pipeline. This checks the real file bytes after upload, so a
// spoofed file is rejected regardless of what it claimed to be.
const SIGNATURES = [
  { format: "jpeg", bytes: [0xff, 0xd8, 0xff] },
  { format: "png", bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { format: "gif", bytes: [0x47, 0x49, 0x46, 0x38] }, // "GIF8"
];

function matchesSignature(buffer, sig) {
  if (buffer.length < sig.bytes.length) return false;
  return sig.bytes.every((byte, i) => buffer[i] === byte);
}

/** WEBP's signature isn't a simple fixed prefix — "RIFF" at byte 0, "WEBP" at byte 8. */
function isWebp(buffer) {
  if (buffer.length < 12) return false;
  return buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
}

/** True if `buffer` actually starts with a recognized image format's magic bytes. */
function isValidImageBuffer(buffer) {
  if (!buffer || !buffer.length) return false;
  return isWebp(buffer) || SIGNATURES.some((sig) => matchesSignature(buffer, sig));
}

module.exports = { isValidImageBuffer };
