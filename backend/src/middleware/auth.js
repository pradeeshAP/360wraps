const { verifyAccessToken } = require("../utils/jwt");
const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

/**
 * Requires a valid `Authorization: Bearer <token>` header. Loads the admin
 * fresh from the database on every request (rather than trusting the JWT
 * payload alone) so a deactivated admin — or one whose password changed
 * after this token was issued — is rejected immediately instead of staying
 * valid until token expiry.
 */
const protect = catchAsync(async (req, res, next) => {
  const header = req.headers.authorization;
  const token = header && header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return next(new AppError("You are not logged in. Please log in to access this resource.", 401));
  }

  const decoded = verifyAccessToken(token);

  const admin = await prisma.admin.findUnique({ where: { id: decoded.sub } });
  if (!admin || !admin.isActive) {
    return next(new AppError("This account no longer has access. Please log in again.", 401));
  }

  if (admin.passwordChangedAt && decoded.iat * 1000 < admin.passwordChangedAt.getTime()) {
    return next(new AppError("Your password was changed recently. Please log in again.", 401));
  }

  req.admin = admin;
  next();
});

/** Restricts a route to admins whose `role` is in the given allow-list. */
function restrictTo(...roles) {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return next(new AppError("You do not have permission to perform this action.", 403));
    }
    next();
  };
}

module.exports = { protect, restrictTo };
