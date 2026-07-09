const crypto = require("crypto");

/** Raw, URL-safe token to hand to the client (cookie, reset link, etc). */
function generateToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString("hex");
}

/** One-way hash for anything we must look up later but never store raw (refresh tokens, reset tokens). */
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/** Cryptographically strong password for seeding accounts without hardcoding one. */
function generatePassword(length = 20) {
  const charset = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*";
  return Array.from(crypto.randomFillSync(new Uint32Array(length)))
    .map((n) => charset[n % charset.length])
    .join("");
}

module.exports = { generateToken, hashToken, generatePassword };
