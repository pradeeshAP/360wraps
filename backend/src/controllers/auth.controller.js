const catchAsync = require("../utils/catchAsync");
const authService = require("../services/auth.service");

const REFRESH_COOKIE_NAME = "refreshToken";
const REFRESH_COOKIE_PATH = "/api/auth";

function refreshCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: REFRESH_COOKIE_PATH,
    maxAge: 30 * 24 * 60 * 60 * 1000, // mirrors JWT_REFRESH_EXPIRES_IN default; cookie just controls browser-side retention
  };
}

function requestMeta(req) {
  return { userAgent: req.headers["user-agent"] || null, ip: req.ip };
}

function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE_NAME, token, refreshCookieOptions());
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, { path: REFRESH_COOKIE_PATH });
}

const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const { accessToken, refreshToken, admin } = await authService.login(email, password, requestMeta(req));
  setRefreshCookie(res, refreshToken);
  res.status(200).json({ status: "success", data: { accessToken, admin } });
});

const refresh = catchAsync(async (req, res) => {
  const incoming = req.cookies?.[REFRESH_COOKIE_NAME];
  const { accessToken, refreshToken, admin } = await authService.refresh(incoming, requestMeta(req));
  setRefreshCookie(res, refreshToken);
  res.status(200).json({ status: "success", data: { accessToken, admin } });
});

const logout = catchAsync(async (req, res) => {
  const incoming = req.cookies?.[REFRESH_COOKIE_NAME];
  await authService.logout(incoming, requestMeta(req));
  clearRefreshCookie(res);
  res.status(200).json({ status: "success", message: "Logged out." });
});

const logoutAll = catchAsync(async (req, res) => {
  await authService.logoutAll(req.admin.id);
  clearRefreshCookie(res);
  res.status(200).json({ status: "success", message: "Logged out of all sessions." });
});

const me = catchAsync(async (req, res) => {
  res.status(200).json({ status: "success", data: { admin: authService.sanitizeAdmin(req.admin) } });
});

const listSessions = catchAsync(async (req, res) => {
  const sessions = await authService.listSessions(req.admin.id);
  res.status(200).json({ status: "success", data: sessions });
});

const revokeSession = catchAsync(async (req, res) => {
  await authService.revokeSession(req.admin.id, req.params.id);
  res.status(200).json({ status: "success", message: "Session revoked." });
});

const changePassword = catchAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  await authService.changePassword(req.admin.id, currentPassword, newPassword, requestMeta(req));
  clearRefreshCookie(res);
  res.status(200).json({ status: "success", message: "Password updated. Please log in again." });
});

const forgotPassword = catchAsync(async (req, res) => {
  const { devToken } = await authService.forgotPassword(req.body.email.toLowerCase(), requestMeta(req));
  res.status(200).json({
    status: "success",
    message: "If an account with that email exists, a password reset link has been sent.",
    ...(devToken && { devToken }), // present only in development, to test the flow without an email service
  });
});

const resetPassword = catchAsync(async (req, res) => {
  const { token, newPassword } = req.body;
  await authService.resetPassword(token, newPassword, requestMeta(req));
  res.status(200).json({ status: "success", message: "Password reset successfully. Please log in." });
});

module.exports = { login, refresh, logout, logoutAll, me, listSessions, revokeSession, changePassword, forgotPassword, resetPassword };
