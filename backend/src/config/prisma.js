/**
 * Single shared PrismaClient instance. Importing this module never opens a
 * database connection by itself — Prisma connects lazily on the first query,
 * so the server can boot fine even before DATABASE_URL is configured.
 */
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
});

module.exports = prisma;
