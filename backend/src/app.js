const path = require("path");
const express = require("express");
const helmet = require("helmet");
const compression = require("compression");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");

const logger = require("./utils/logger");
const { apiLimiter } = require("./middleware/rateLimiter");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");
const routes = require("./routes");
const staticPages = require("./staticPages");
const minifyMiddleware = require("./middleware/minify");
const { FRONTEND_ROOT } = require("./utils/seo");

const app = express();

// Render (and any platform PaaS) terminates TLS and proxies requests through
// a load balancer, so without this every req.ip is the proxy's internal IP —
// silently breaking per-IP rate limiting and the audit log's IP column.
// `1` trusts exactly one hop (the platform's own proxy), not an arbitrary
// X-Forwarded-For chain a client could spoof.
app.set("trust proxy", 1);

// Security headers.
// Custom CSP — Express now serves the real frontend pages (not just JSON
// API responses), so helmet's default directives must actually accommodate
// what those pages load: GSAP/Lenis/SplitType/Three.js from CDNs, an inline
// <script> on contact.html (package preselect) and the JSON-LD <script>
// blocks the SEO system injects, and every product photo on Cloudinary.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
        styleSrc: ["'self'", "https:", "'unsafe-inline'"],
        fontSrc: ["'self'", "https:", "data:"],
        imgSrc: ["'self'", "data:", "https://res.cloudinary.com"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'self'"],
        upgradeInsecureRequests: [],
      },
    },
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  })
);

// This site uses none of these browser features anywhere — explicitly
// denying them is a no-cost Lighthouse Best Practices/security win.
app.use((req, res, next) => {
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), interest-cohort=()");
  next();
});

// Gzip/Brotli — negotiates 'br' first (Node's built-in zlib brotli, no
// extra dependency needed beyond `compression` itself), falls back to
// gzip/deflate for older clients. Mounted this early so it wraps every
// response below, including the SEO-rendered HTML, minified JS/CSS, and
// every JSON API response.
app.use(compression());

// HTTP request logging
app.use(
  morgan(process.env.NODE_ENV === "production" ? "combined" : "dev", {
    stream: { write: (line) => logger.info(line.trim()) },
  })
);

// CORS — comma-separated list of allowed origins in CORS_ORIGIN
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : true,
    credentials: true,
  })
);

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// FRONTEND_ROOT is the repo root, and backend/ lives inside it as a sibling
// of the public css/js/images/admin directories — so express.static below,
// serving FRONTEND_ROOT recursively, would otherwise hand out the entire
// backend source tree (controllers, middleware, the full Prisma schema,
// package.json with exact dependency versions) to anyone who requests
// /backend/whatever. Express's static dotfile rule already blocks
// /backend/.env specifically, but nothing else under that directory.
// Block every non-public top-level directory before any static-serving
// middleware ever sees the request, regardless of deployment method.
const BLOCKED_TOP_LEVEL_PATHS = ["/backend", "/.git", "/.github", "/.claude", "/data", "/node_modules"];
app.use((req, res, next) => {
  if (BLOCKED_TOP_LEVEL_PATHS.some((blocked) => req.path === blocked || req.path.startsWith(`${blocked}/`))) {
    return res.sendStatus(404);
  }
  next();
});

// SEO-injected page routes (/, /about.html, ...), /robots.txt, /sitemap.xml
// — must come before express.static below, which would otherwise serve
// these same HTML files straight off disk with no injection at all.
app.use(staticPages);

// Self-hosted .js/.css minified on the fly (cached in memory until the
// source file changes) — must also come before express.static, which
// would otherwise serve the unminified original.
app.use(minifyMiddleware(FRONTEND_ROOT));

// Everything else (images, admin/*.html) — served as plain static files.
// 1-hour cache: long enough to meaningfully help repeat visits within a
// session, short enough that an admin/content edit doesn't stay stale for
// days. ETag (on by default) covers revalidation beyond that window.
app.use(express.static(FRONTEND_ROOT, { maxAge: "1h", etag: true, lastModified: true }));

// Health checks are mounted ahead of the rate limiter on purpose — Render
// (and any uptime monitor) polls this frequently during rolling deploys,
// and a false-positive rate-limit trip here would block a deploy from ever
// being marked healthy or wrongly flag the service as down.
app.use("/api/health", require("./routes/health.routes"));

// Rate limiting — applied to all other /api routes
app.use("/api", apiLimiter);

// Routes
app.use("/api", routes);

// A browser landing on a dead link (typo, old bookmark, broken backlink)
// must see the site's own branded 404 page, not the bare JSON error blob
// `notFound` below produces for API consumers — that JSON response is
// correct for /api/* but a poor, jarring experience for a real visitor.
app.use((req, res, next) => {
  if (req.method !== "GET" || req.path.startsWith("/api/")) return next();
  res.status(404).sendFile(path.join(FRONTEND_ROOT, "404.html"));
});

// 404 handler — catches any request that didn't match a route above
// (in practice, now just /api/* requests, see the HTML 404 above)
app.use(notFound);

// Central error handler — must be the last middleware registered
app.use(errorHandler);

module.exports = app;
