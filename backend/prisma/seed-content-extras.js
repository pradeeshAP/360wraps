/**
 * One-off, idempotent seed for the 5 decorative-content resources added to
 * make every part of the public site API-driven (FounderFeature,
 * AboutValue, TimelineItem, WhyChooseItem, PartnerLogo). Mirrors the exact
 * copy that used to be hardcoded in index.html/about.html so switching the
 * frontend to fetch these from the API causes no visible change. Each
 * model is only seeded if currently empty, so re-running this is harmless.
 *
 * Usage: node prisma/seed-content-extras.js
 */
require("dotenv").config();
const prisma = require("../src/config/prisma");

async function seedIfEmpty(model, name, rows) {
  const count = await prisma[model].count();
  if (count > 0) {
    console.log(`SKIP ${name}: already has ${count} row(s).`);
    return;
  }
  await prisma[model].createMany({ data: rows });
  console.log(`OK   ${name}: seeded ${rows.length} row(s).`);
}

async function run() {
  await seedIfEmpty("founderFeature", "FounderFeature", [
    { title: "Premium Quality", description: "Only trusted global brands and materials.", order: 1 },
    { title: "Expert Installation", description: "Skilled workmanship and precision finishing.", order: 2 },
    { title: "Customer Satisfaction", description: "Every project is treated with care and passion.", order: 3 },
  ]);

  await seedIfEmpty("aboutValue", "AboutValue", [
    {
      icon: "fa-solid fa-shield-halved",
      title: "Premium Materials Only",
      description: "We partner with XPEL, 3M, Avery Dennison, Ceramic Pro and other global leaders — never compromising on quality.",
      order: 1,
    },
    {
      icon: "fa-solid fa-screwdriver-wrench",
      title: "Expert Craftsmanship",
      description: "Every installer is trained in precision techniques — clean edges, bubble-free application and flawless finishing.",
      order: 2,
    },
    {
      icon: "fa-solid fa-handshake",
      title: "Transparent Process",
      description: "From consultation to delivery, we walk you through options, timelines and care instructions with complete honesty.",
      order: 3,
    },
    {
      icon: "fa-solid fa-certificate",
      title: "Warranty & Support",
      description: "Genuine product warranties plus after-sales support so your investment stays protected for years.",
      order: 4,
    },
  ]);

  await seedIfEmpty("timelineItem", "TimelineItem", [
    { year: "2019", title: "The Beginning", description: "360 Wraps opens in Nagercoil with a focus on bike graphics and basic detailing services.", order: 1 },
    { year: "2021", title: "Expanding Services", description: "Added full vinyl wraps, ceramic coating and expanded into premium car customization.", order: 2 },
    { year: "2023", title: "PPF Specialization", description: "Became an authorized installer for leading PPF brands, protecting 500+ vehicles annually.", order: 3 },
    { year: "2026", title: "Today", description: "A full-service studio trusted by riders and drivers across Tamil Nadu for transformations that last.", order: 4 },
  ]);

  await seedIfEmpty("whyChooseItem", "WhyChooseItem", [
    { title: "Premium Materials", description: "We use globally trusted brands for wraps, PPF and ceramic coatings.", order: 1 },
    { title: "Professional Installation", description: "Precision workmanship with years of expertise.", order: 2 },
    { title: "Warranty Support", description: "Genuine product warranty and after-sales support.", order: 3 },
    { title: "Attention To Detail", description: "Every vehicle is treated with care and perfection.", order: 4 },
  ]);

  await seedIfEmpty("partnerLogo", "PartnerLogo", [
    { name: "XPEL", logo: "images/logos/xpel.png", category: "PPF", order: 1 },
    { name: "3M", logo: "images/logos/3m.png", category: "PPF", order: 2 },
    { name: "Suntek", logo: "images/logos/suntek.png", category: "PPF", order: 3 },
    { name: "Garware", logo: "images/logos/garware.png", category: "PPF", order: 4 },
    { name: "Avery Dennison", logo: "images/logos/avery.png", category: "Wraps", order: 5 },
    { name: "Hexis", logo: "images/logos/hexis.png", category: "Wraps", order: 6 },
    { name: "Oracal", logo: "images/logos/oracal.png", category: "Wraps", order: 7 },
    { name: "3M", logo: "images/logos/3m.png", category: "Wraps", order: 8 },
    { name: "Llumar", logo: "images/logos/llumar.png", category: "Sun Film", order: 9 },
    { name: "Garware", logo: "images/logos/garware.png", category: "Sun Film", order: 10 },
    { name: "3M", logo: "images/logos/3m.png", category: "Sun Film", order: 11 },
    { name: "Ceramic Pro", logo: "images/logos/ceramicpro.png", category: "Ceramic", order: 12 },
    { name: "Gtechniq", logo: "images/logos/gtechniq.png", category: "Ceramic", order: 13 },
    { name: "CarPro", logo: "images/logos/carpro.png", category: "Ceramic", order: 14 },
  ]);
}

run()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
