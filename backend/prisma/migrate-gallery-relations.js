/**
 * One-time, idempotent backfill for the Gallery relational redesign:
 * populates afterImage/title/bikeBrandId+bikeModelId/carBrandId+carModelId
 * from the legacy image/caption/brandModel columns. Safe to re-run — every
 * step only touches rows that still need it. Run BEFORE the follow-up
 * migration that drops the legacy columns (see drop-gallery-legacy-columns.js).
 *
 * Usage: node prisma/migrate-gallery-relations.js
 */
require("dotenv").config();
const prisma = require("../src/config/prisma");

// The 2 seeded rows that predate the brandModel column never got one set,
// but their caption text unambiguously names the model — map those by hand
// rather than building a generic fuzzy-text matcher for 2 rows.
const CAPTION_FALLBACK_SLUG = {
  "BMW S1000RR — Satin Grey Full Wrap": "s1000rr",
  "KTM ADV390 — Rally Edition Graphics": "adv390",
};

async function backfillImagesAndTitles() {
  const rows = await prisma.gallery.findMany({
    where: { OR: [{ afterImage: null }, { title: null }] },
    include: {
      bikeModel: { select: { name: true } },
      bikeBrand: { select: { name: true } },
      carModel: { select: { name: true } },
      carBrand: { select: { name: true } },
    },
  });

  let updated = 0;
  for (const row of rows) {
    const brandName = row.bikeBrand?.name || row.carBrand?.name;
    const modelName = row.bikeModel?.name || row.carModel?.name;
    const modelTitle = modelName ? (brandName ? `${brandName} ${modelName}` : modelName) : null;
    const title = row.title || (row.caption ? row.caption.split(/\s+—\s+/).slice(1).join(" — ") || row.caption : null) || modelTitle || "Untitled";

    await prisma.gallery.update({
      where: { id: row.id },
      data: { afterImage: row.afterImage || row.image, title },
    });
    updated++;
  }
  console.log(`afterImage/title backfilled: ${updated} row(s).`);
}

async function backfillBrandModelRelations() {
  const bikeModels = await prisma.bikeModel.findMany({ select: { id: true, slug: true, bikeBrandId: true } });
  const carModels = await prisma.carModel.findMany({ select: { id: true, slug: true, carBrandId: true } });
  const bikeBySlug = new Map(bikeModels.map((m) => [m.slug, m]));
  const carBySlug = new Map(carModels.map((m) => [m.slug, m]));

  const rows = await prisma.gallery.findMany({
    where: { AND: [{ bikeModelId: null }, { carModelId: null }] },
  });

  let resolved = 0;
  let unresolved = 0;
  for (const row of rows) {
    const slug = row.brandModel || CAPTION_FALLBACK_SLUG[row.caption || ""] || null;
    if (!slug) {
      unresolved++;
      continue;
    }

    if (row.type === "BIKE") {
      const match = bikeBySlug.get(slug);
      if (!match) {
        console.warn(`  SKIP gallery ${row.id}: no BikeModel matches slug "${slug}"`);
        unresolved++;
        continue;
      }
      await prisma.gallery.update({ where: { id: row.id }, data: { bikeModelId: match.id, bikeBrandId: match.bikeBrandId } });
      resolved++;
    } else if (row.type === "CAR") {
      const match = carBySlug.get(slug);
      if (!match) {
        console.warn(`  SKIP gallery ${row.id}: no CarModel matches slug "${slug}"`);
        unresolved++;
        continue;
      }
      await prisma.gallery.update({ where: { id: row.id }, data: { carModelId: match.id, carBrandId: match.carBrandId } });
      resolved++;
    }
  }
  console.log(`brand/model relations resolved: ${resolved} row(s). Unresolved (no brand/model — stays general gallery item): ${unresolved}.`);
}

async function run() {
  await backfillImagesAndTitles();
  await backfillBrandModelRelations();

  const remaining = await prisma.gallery.count({ where: { OR: [{ afterImage: null }, { title: null }] } });
  console.log(`\nRows still missing afterImage/title after backfill: ${remaining} (should be 0).`);
}

run()
  .catch((err) => {
    console.error("Backfill failed:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
