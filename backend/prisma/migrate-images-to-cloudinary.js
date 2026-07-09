/**
 * One-time, idempotent migration: uploads every locally-referenced image
 * (stored as a relative path like "images/gallery/gallery1.jpg") to
 * Cloudinary, then rewrites the DB row's field to the resulting Cloudinary
 * URL. Already-migrated rows (value already a Cloudinary URL) are skipped,
 * so this is safe to re-run after interruption or to pick up new rows.
 *
 * Usage: node prisma/migrate-images-to-cloudinary.js
 */
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const prisma = require("../src/config/prisma");
const cloudinaryService = require("../src/utils/cloudinaryService");

const REPO_ROOT = path.join(__dirname, "..", "..");

// Each entry: which model/field to migrate, and which Cloudinary subfolder
// to file it under — mirrors the `folder` values already used by the live
// admin upload forms (admin/js/*.js) so old and new uploads land together.
const TARGETS = [
  { model: "heroSlide", fields: ["image"], folder: "hero" },
  { model: "founder", fields: ["image"], folder: "founder" },
  { model: "service", fields: ["image"], folder: "services" },
  { model: "gallery", fields: ["image"], folder: "gallery" },
  { model: "bikeBrand", fields: ["logo"], folder: "bike-brands" },
  { model: "bikeModel", fields: ["image"], folder: "bike-models" },
  { model: "carBrand", fields: ["logo"], folder: "car-brands" },
  { model: "carModel", fields: ["image"], folder: "car-models" },
  { model: "testimonial", fields: ["image"], folder: "testimonials" },
  { model: "blog", fields: ["image"], folder: "blogs" },
  { model: "offer", fields: ["image"], folder: "offers" },
  { model: "teamMember", fields: ["image"], folder: "team" },
  { model: "websiteSettings", fields: ["logo", "favicon"], folder: "settings" },
  { model: "seoSettings", fields: ["ogImage"], folder: "settings" },
  { model: "aboutContent", fields: ["image"], folder: "about" },
  { model: "partnerLogo", fields: ["logo"], folder: "partners" },
];

function isLocalPath(value) {
  return typeof value === "string" && value.trim().length > 0 && !cloudinaryService.isCloudinaryUrl(value);
}

async function migrateRow(model, row, field, folder, stats) {
  const value = row[field];
  if (!isLocalPath(value)) return;

  const localPath = path.join(REPO_ROOT, value.replace(/^\/+/, ""));
  if (!fs.existsSync(localPath)) {
    stats.missing.push(`${model}.${field} (${row.id}): ${value} — file not found at ${localPath}`);
    return;
  }

  try {
    const buffer = fs.readFileSync(localPath);
    const mimetype = guessMimeType(localPath);
    const uploaded = await cloudinaryService.uploadBuffer(buffer, mimetype, folder);
    await prisma[model].update({ where: { id: row.id }, data: { [field]: uploaded.url } });
    stats.migrated.push(`${model}.${field} (${row.id}): ${value} -> ${uploaded.url}`);
  } catch (err) {
    stats.failed.push(`${model}.${field} (${row.id}): ${value} — ${err.message}`);
  }
}

function guessMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const map = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml" };
  return map[ext] || "image/jpeg";
}

async function run() {
  if (!cloudinaryService.isConfigured()) {
    console.error("Cloudinary is not configured (CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET missing from .env). Aborting.");
    process.exitCode = 1;
    return;
  }

  const stats = { migrated: [], failed: [], missing: [] };

  for (const target of TARGETS) {
    const rows = await prisma[target.model].findMany();
    for (const row of rows) {
      for (const field of target.fields) {
        await migrateRow(target.model, row, field, target.folder, stats);
      }
    }
  }

  console.log(`\nMigrated: ${stats.migrated.length}`);
  stats.migrated.forEach((line) => console.log(`  OK   ${line}`));

  console.log(`\nMissing local files: ${stats.missing.length}`);
  stats.missing.forEach((line) => console.log(`  SKIP ${line}`));

  console.log(`\nFailed uploads: ${stats.failed.length}`);
  stats.failed.forEach((line) => console.log(`  FAIL ${line}`));

  if (stats.failed.length) process.exitCode = 1;
}

run()
  .catch((err) => {
    console.error("Migration crashed:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
