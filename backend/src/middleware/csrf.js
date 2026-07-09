const AppError = require("../utils/AppError");

/**
 * CSRF mitigation for the two routes that authenticate purely via the
 * ambient httpOnly refresh cookie, with no Bearer token required:
 * POST /auth/refresh and POST /auth/logout. Every other mutating route in
 * this API requires `Authorization: Bearer <token>` — a cross-site page can
 * neither read that token (it lives only in the legitimate frontend's JS
 * memory) nor get the browser to auto-attach it, so those routes are
 * already CSRF-resistant by construction. Only these two cookie-only
 * routes need an explicit check.
 *
 * Uses an Origin allow-list rather than a token-based scheme (csurf-style)
 * since there's no server-rendered form to embed a token into — this is
 * the same technique used by Stripe/GitHub-style APIs for cookie-auth
 * endpoints. `Origin` (unlike `Referer`) cannot be suppressed by the
 * browser on a genuine cross-origin fetch/XHR, so a malicious site's
 * forged request will always carry it; same-origin navigations and
 * non-browser clients (curl, mobile apps) legitimately omit it and are
 * allowed through unchecked — they aren't the attack this defends against.
 */
function requireTrustedOrigin(req, res, next) {
  const origin = req.headers.origin;
  if (!origin) return next();

  // When Express serves both the frontend and the API from the same port
  // (single-process deployment), the browser sends Origin: <same-host>.
  // That cannot be a cross-site request, so it's always safe to allow.
  const selfOrigin = `${req.protocol}://${req.get("host")}`;
  if (origin === selfOrigin) return next();

  const allowed = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  // Mirrors app.js's own CORS posture: an unset CORS_ORIGIN means "allow
  // any origin" in dev (the existing `cors({ origin: true })` fallback) —
  // this check shouldn't be stricter than the CORS policy it's layered on.
  if (allowed.length === 0 || allowed.includes(origin)) return next();

  return next(new AppError("Request blocked: origin not allowed.", 403));
}

module.exports = requireTrustedOrigin;
