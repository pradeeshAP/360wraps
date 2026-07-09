require("dotenv").config();

const validateEnv = require("./config/validateEnv");
const env = validateEnv();

const app = require("./app");
const prisma = require("./config/prisma");

const PORT = env.PORT;

const server = app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`360 Wraps API running on http://localhost:${PORT} [${process.env.NODE_ENV || "development"}]`);
});

// Catch bugs that slip past route-level error handling.
process.on("unhandledRejection", (err) => {
  // eslint-disable-next-line no-console
  console.error("UNHANDLED REJECTION! Shutting down...", err);
  server.close(() => process.exit(1));
});

process.on("uncaughtException", (err) => {
  // eslint-disable-next-line no-console
  console.error("UNCAUGHT EXCEPTION! Shutting down...", err);
  process.exit(1);
});

function shutdown(signal) {
  // eslint-disable-next-line no-console
  console.log(`${signal} received. Closing server gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
