const express = require("express");
const prisma = require("../config/prisma");

const router = express.Router();

// Bare liveness — process is up and able to handle HTTP at all. Deliberately
// does not touch the database, so it stays fast and reliable even if the DB
// is briefly unreachable (a platform shouldn't kill/restart a healthy
// process just because its dependency hiccuped).
router.get("/live", (req, res) => {
  res.status(200).json({ status: "success", message: "alive", timestamp: new Date().toISOString() });
});

// Full readiness — actually proves the app can serve real traffic, not just
// that the process exists. This is what Render's healthCheckPath should
// point at: a rolling deploy that only checks liveness would happily route
// traffic to a new instance with a broken DATABASE_URL.
router.get("/", async (req, res) => {
  const checks = { database: "unknown", cloudinary: "unknown" };
  let healthy = true;

  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.database = "ok";
  } catch (err) {
    checks.database = "unreachable";
    healthy = false;
  }

  checks.cloudinary =
    process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
      ? "configured"
      : "disabled";

  res.status(healthy ? 200 : 503).json({
    status: healthy ? "success" : "fail",
    message: healthy ? "360 Wraps API is running." : "360 Wraps API is degraded.",
    checks,
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
