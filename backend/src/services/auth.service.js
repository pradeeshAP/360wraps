const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");
const logger = require("../utils/logger");
const { hashPassword, comparePassword } = require("../utils/password");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../utils/jwt");
const { generateToken, hashToken } = require("../utils/crypto");
const { writeAuditLog } = require("../utils/auditLog");

const MAX_LOGIN_ATTEMPTS = parseInt(process.env.ACCOUNT_LOCK_MAX_ATTEMPTS, 10) || 5;
const LOCK_DURATION_MS = parseInt(process.env.ACCOUNT_LOCK_DURATION_MS, 10) || 15 * 60 * 1000;
const RESET_TOKEN_EXPIRES_MS = (parseInt(process.env.PASSWORD_RESET_EXPIRES_MIN, 10) || 15) * 60 * 1000;
const REFRESH_TOKEN_EXPIRES_MS = parseRefreshTtlMs(process.env.JWT_REFRESH_EXPIRES_IN || "30d");

// jsonwebtoken's `expiresIn` accepts "30d"/"15m"-style strings; we need the
// equivalent in milliseconds to compute the RefreshToken row's expiresAt.
function parseRefreshTtlMs(value) {
  const match = /^(\d+)([smhd])$/.exec(value);
  if (!match) return 30 * 24 * 60 * 60 * 1000;
  const amount = parseInt(match[1], 10);
  const unitMs = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 }[match[2]];
  return amount * unitMs;
}

function sanitizeAdmin(admin) {
  const { password, passwordResetToken, passwordResetExpires, failedLoginAttempts, lockedUntil, ...rest } = admin;
  return rest;
}

async function issueTokenPair(admin, meta = {}) {
  const accessToken = signAccessToken({ sub: admin.id, role: admin.role });
  const rawRefreshToken = signRefreshToken({ sub: admin.id });

  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(rawRefreshToken),
      adminId: admin.id,
      userAgent: meta.userAgent || null,
      ip: meta.ip || null,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_EXPIRES_MS),
    },
  });

  return { accessToken, refreshToken: rawRefreshToken };
}

async function login(email, password, meta = {}) {
  const admin = await prisma.admin.findUnique({ where: { email } });

  // Same generic message whether the account doesn't exist or the password
  // is wrong — never reveal which one to an attacker.
  if (!admin || !admin.isActive) {
    writeAuditLog({ ip: meta.ip, userAgent: meta.userAgent, actor: { id: null, email } }, "LOGIN_FAILED", "Admin", {
      summary: "Login failed: unknown or inactive account",
    });
    throw new AppError("Invalid email or password.", 401);
  }

  if (admin.lockedUntil && admin.lockedUntil > new Date()) {
    const minutes = Math.ceil((admin.lockedUntil.getTime() - Date.now()) / 60000);
    writeAuditLog({ ip: meta.ip, userAgent: meta.userAgent, actor: admin }, "LOGIN_FAILED", "Admin", {
      resourceId: admin.id,
      summary: "Login failed: account locked",
    });
    throw new AppError(`This account is temporarily locked due to repeated failed login attempts. Try again in ${minutes} minute(s).`, 423);
  }

  const isMatch = await comparePassword(password, admin.password);
  if (!isMatch) {
    const attempts = admin.failedLoginAttempts + 1;
    const lockingNow = attempts >= MAX_LOGIN_ATTEMPTS;
    await prisma.admin.update({
      where: { id: admin.id },
      data: {
        failedLoginAttempts: lockingNow ? 0 : attempts,
        lockedUntil: lockingNow ? new Date(Date.now() + LOCK_DURATION_MS) : null,
      },
    });
    if (lockingNow) {
      logger.warn(`Account locked after ${attempts} failed attempts: ${email}`);
    }
    writeAuditLog({ ip: meta.ip, userAgent: meta.userAgent, actor: admin }, "LOGIN_FAILED", "Admin", {
      resourceId: admin.id,
      summary: lockingNow ? "Login failed: wrong password (account now locked)" : "Login failed: wrong password",
    });
    throw new AppError("Invalid email or password.", 401);
  }

  await prisma.admin.update({
    where: { id: admin.id },
    data: { failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
  });

  writeAuditLog({ ip: meta.ip, userAgent: meta.userAgent, actor: admin }, "LOGIN_SUCCESS", "Admin", { resourceId: admin.id });

  const tokens = await issueTokenPair(admin, meta);
  return { ...tokens, admin: sanitizeAdmin(admin) };
}

async function refresh(rawRefreshToken, meta = {}) {
  if (!rawRefreshToken) {
    throw new AppError("No refresh token provided.", 401);
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new AppError("Invalid or expired refresh token. Please log in again.", 401);
  }

  const tokenHash = hashToken(rawRefreshToken);
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash } });

  if (!stored || stored.revokedAt || stored.expiresAt < new Date() || stored.adminId !== decoded.sub) {
    throw new AppError("Invalid or expired refresh token. Please log in again.", 401);
  }

  const admin = await prisma.admin.findUnique({ where: { id: decoded.sub } });
  if (!admin || !admin.isActive) {
    throw new AppError("This account no longer has access.", 401);
  }

  // Rotate: revoke the token just used and issue a brand new pair. Reusing
  // an already-revoked refresh token (e.g. a stolen, replayed one) will now
  // fail the `revokedAt` check above on its next use.
  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
  const tokens = await issueTokenPair(admin, meta);
  return { ...tokens, admin: sanitizeAdmin(admin) };
}

async function logout(rawRefreshToken, meta = {}) {
  if (!rawRefreshToken) return;
  const tokenHash = hashToken(rawRefreshToken);
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    select: { adminId: true, admin: { select: { email: true } } },
  });
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  if (stored) {
    writeAuditLog(
      { ip: meta.ip, userAgent: meta.userAgent, actor: { id: stored.adminId, email: stored.admin?.email } },
      "LOGOUT",
      "Admin",
      { resourceId: stored.adminId }
    );
  }
}

async function logoutAll(adminId) {
  await prisma.refreshToken.updateMany({
    where: { adminId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

async function listSessions(adminId) {
  const sessions = await prisma.refreshToken.findMany({
    where: { adminId, revokedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
    select: { id: true, userAgent: true, ip: true, createdAt: true, expiresAt: true },
  });
  return sessions;
}

async function revokeSession(adminId, sessionId) {
  const session = await prisma.refreshToken.findFirst({ where: { id: sessionId, adminId } });
  if (!session) {
    throw new AppError("Session not found.", 404);
  }
  await prisma.refreshToken.update({ where: { id: sessionId }, data: { revokedAt: new Date() } });
}

async function changePassword(adminId, currentPassword, newPassword, meta = {}) {
  const admin = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!admin) {
    throw new AppError("Admin not found.", 404);
  }

  const isMatch = await comparePassword(currentPassword, admin.password);
  if (!isMatch) {
    throw new AppError("Current password is incorrect.", 401);
  }

  const newHash = await hashPassword(newPassword);
  await prisma.admin.update({
    where: { id: adminId },
    data: { password: newHash, passwordChangedAt: new Date() },
  });

  writeAuditLog({ ip: meta.ip, userAgent: meta.userAgent, actor: admin }, "PASSWORD_CHANGED", "Admin", { resourceId: admin.id });

  // A password change invalidates every existing session, including the
  // one used to make this request — the client must log in again.
  await logoutAll(adminId);
}

// Always resolves to a generic success message (never reveals whether the
// email exists) to avoid account enumeration via the forgot-password form.
async function forgotPassword(email, meta = {}) {
  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin || !admin.isActive) {
    logger.info(`Password reset requested for unknown/inactive email: ${email}`);
    return { devToken: null };
  }

  const rawToken = generateToken();
  await prisma.admin.update({
    where: { id: admin.id },
    data: {
      passwordResetToken: hashToken(rawToken),
      passwordResetExpires: new Date(Date.now() + RESET_TOKEN_EXPIRES_MS),
    },
  });

  // No email service is configured yet — this is where one would send
  // `rawToken` via email. For now it's logged server-side so the flow is
  // testable end to end.
  logger.info(`Password reset token for ${email}: ${rawToken} (expires in ${RESET_TOKEN_EXPIRES_MS / 60000} min)`);
  writeAuditLog({ ip: meta.ip, userAgent: meta.userAgent, actor: admin }, "PASSWORD_RESET_REQUESTED", "Admin", { resourceId: admin.id });

  return { devToken: process.env.NODE_ENV === "development" ? rawToken : null };
}

async function resetPassword(rawToken, newPassword, meta = {}) {
  const tokenHash = hashToken(rawToken);
  const admin = await prisma.admin.findFirst({
    where: { passwordResetToken: tokenHash, passwordResetExpires: { gt: new Date() } },
  });

  if (!admin) {
    throw new AppError("Password reset token is invalid or has expired.", 400);
  }

  const newHash = await hashPassword(newPassword);
  await prisma.admin.update({
    where: { id: admin.id },
    data: {
      password: newHash,
      passwordChangedAt: new Date(),
      passwordResetToken: null,
      passwordResetExpires: null,
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
  });

  writeAuditLog({ ip: meta.ip, userAgent: meta.userAgent, actor: admin }, "PASSWORD_RESET_COMPLETED", "Admin", { resourceId: admin.id });

  await logoutAll(admin.id);
}

module.exports = {
  sanitizeAdmin,
  login,
  refresh,
  logout,
  logoutAll,
  listSessions,
  revokeSession,
  changePassword,
  forgotPassword,
  resetPassword,
};
