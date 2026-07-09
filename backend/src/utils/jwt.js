const jwt = require("jsonwebtoken");

function requireSecret(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set in the environment`);
  }
  return value;
}

function signAccessToken(payload, options = {}) {
  return jwt.sign(payload, requireSecret("JWT_SECRET"), {
    expiresIn: process.env.JWT_EXPIRES_IN || "15m",
    ...options,
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, requireSecret("JWT_SECRET"));
}

// Refresh tokens are signed with a separate secret so that a leaked access
// token can never be replayed as a refresh token (and vice versa).
function signRefreshToken(payload, options = {}) {
  return jwt.sign(payload, requireSecret("JWT_REFRESH_SECRET"), {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "30d",
    ...options,
  });
}

function verifyRefreshToken(token) {
  return jwt.verify(token, requireSecret("JWT_REFRESH_SECRET"));
}

module.exports = {
  signAccessToken,
  verifyAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  // Backwards-compatible aliases used elsewhere in this codebase.
  signToken: signAccessToken,
  verifyToken: verifyAccessToken,
};
