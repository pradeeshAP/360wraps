/**
 * One-time, idempotent seed for the 6 static-page SeoPage rows. Defaults are
 * pulled verbatim from each page's previous hardcoded <title>/<meta
 * description>/og:title/og:description tags (now replaced by the
 * <!-- SEO_HEAD --> placeholder — see app.js's renderPage()), so nothing
 * changes for visitors the moment this ships; admins edit from here via
 * admin/seo.html. Safe to re-run — upserts by `slug`, never overwrites an
 * already-edited row.
 *
 * Usage: node prisma/seed-seo-pages.js
 */
require("dotenv").config();
const prisma = require("../src/config/prisma");

const PAGES = [
  {
    slug: "home",
    path: "/",
    metaTitle: "360 Wraps Nagercoil | PPF, Wraps & Detailing",
    metaDescription:
      "360 Wraps Nagercoil — premium PPF, vinyl wraps, ceramic coating, graphics kits and detailing for cars and bikes in Tamil Nadu.",
    ogTitle: "360 Wraps Nagercoil",
    ogDescription: "Premium vehicle protection and customization studio. PPF, wraps, ceramic coating and more.",
    sitemapPriority: 1.0,
    sitemapChangeFreq: "weekly",
  },
  {
    slug: "about",
    path: "/about.html",
    metaTitle: "About Us | 360 Wraps Nagercoil",
    metaDescription:
      "Learn about 360 Wraps Nagercoil — our story, team, values and commitment to premium vehicle customization since 2019.",
    sitemapPriority: 0.6,
    sitemapChangeFreq: "monthly",
  },
  {
    slug: "bikes",
    path: "/bikes.html",
    metaTitle: "Bike Collections | 360 Wraps Nagercoil",
    metaDescription: "Premium motorcycle wraps, graphics kits and PPF for Yamaha, KTM, BMW and more at 360 Wraps Nagercoil.",
    sitemapPriority: 0.8,
    sitemapChangeFreq: "weekly",
  },
  {
    slug: "cars",
    path: "/cars.html",
    metaTitle: "Car Collections | 360 Wraps Nagercoil",
    metaDescription: "Premium car wraps, PPF and ceramic coating for BMW, Porsche, Toyota and more at 360 Wraps Nagercoil.",
    sitemapPriority: 0.8,
    sitemapChangeFreq: "weekly",
  },
  {
    slug: "gallery",
    path: "/gallery.html",
    metaTitle: "Gallery | 360 Wraps Nagercoil",
    metaDescription:
      "Browse our gallery of premium car and bike wraps, PPF installations and detailing projects at 360 Wraps Nagercoil.",
    sitemapPriority: 0.7,
    sitemapChangeFreq: "weekly",
  },
  {
    slug: "contact",
    path: "/contact.html",
    metaTitle: "Contact | 360 Wraps Nagercoil",
    metaDescription: "Contact 360 Wraps Nagercoil for PPF, vinyl wraps, ceramic coating and detailing. Get a free quote today.",
    sitemapPriority: 0.5,
    sitemapChangeFreq: "monthly",
  },
];

async function run() {
  let created = 0;
  let skipped = 0;
  for (const page of PAGES) {
    const existing = await prisma.seoPage.findUnique({ where: { slug: page.slug } });
    if (existing) {
      skipped++;
      continue;
    }
    await prisma.seoPage.create({ data: page });
    created++;
  }
  console.log(`SeoPage rows created: ${created}. Already existed (skipped): ${skipped}.`);
}

run()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
