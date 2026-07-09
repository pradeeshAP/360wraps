/**
 * One-time content migration: copies the hand-written static content that
 * used to live in index.html / about.html / bikes.html / cars.html /
 * js/model-galleries.js into the database, so switching the public site to
 * the live API doesn't leave it blank. Safe to re-run — every block either
 * upserts on a natural unique key or guards itself with a row-count check.
 *
 * Run with: node prisma/seed-public-content.js
 */
require("dotenv").config();
const prisma = require("../src/config/prisma");

const WHATSAPP_NUMBER = "919003423638";

async function seedSingletons() {
  const websiteSettings = await prisma.websiteSettings.findFirst();
  const websiteData = { siteName: "360 Wraps Nagercoil", tagline: "Premium Vehicle Protection & Customization" };
  if (websiteSettings) await prisma.websiteSettings.update({ where: { id: websiteSettings.id }, data: websiteData });
  else await prisma.websiteSettings.create({ data: websiteData });

  const contactInfo = await prisma.contactInfo.findFirst();
  const contactData = {
    phone: "+91 90034 23638",
    whatsapp: "+91 90034 23638",
    email: "info@360wraps.com",
    address: "Nagercoil, Tamil Nadu, India",
    workingHours: "Mon – Sat: 9:00 AM – 8:00 PM",
    mapEmbed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3942.865887654321!2d77.4115!3d8.1833!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b0852c4c4c4c4c5%3A0x0!2sNagercoil%2C%20Tamil%20Nadu!5e0!3m2!1sen!2sin!4v1719000000000!5m2!1sen!2sin",
  };
  if (contactInfo) await prisma.contactInfo.update({ where: { id: contactInfo.id }, data: contactData });
  else await prisma.contactInfo.create({ data: contactData });

  const aboutContent = await prisma.aboutContent.findFirst();
  const aboutData = {
    heading: "About 360 Wraps",
    subheading: "Nagercoil's trusted studio for premium vehicle protection, wraps and detailing since 2019.",
    missionTitle: "Driven By Passion, Built With Precision",
    missionText:
      "360 Wraps Nagercoil started with a simple belief: every vehicle deserves world-class protection and a finish that turns heads. What began as a small detailing studio has grown into one of Kanyakumari district's most trusted names for paint protection film, vinyl wraps, graphics kits and ceramic coating. We work on everything from daily commuters to superbikes and luxury sedans — always using globally trusted materials and installation techniques that meet international standards.",
    visionTitle: "What Sets Us Apart",
    visionText:
      "We partner with XPEL, 3M, Avery Dennison, Ceramic Pro and other global leaders, pairing premium materials with expert craftsmanship, a transparent process, and genuine warranty support on every project.",
    image: "images/founder/founder.jpeg",
  };
  if (aboutContent) await prisma.aboutContent.update({ where: { id: aboutContent.id }, data: aboutData });
  else await prisma.aboutContent.create({ data: aboutData });

  const siteStatistic = await prisma.siteStatistic.findFirst();
  const statsData = { vehiclesProtected: 1500, yearsExperience: 7, happyClients: 1200, projectsCompleted: 1650 };
  if (siteStatistic) await prisma.siteStatistic.update({ where: { id: siteStatistic.id }, data: statsData });
  else await prisma.siteStatistic.create({ data: statsData });

  const seoSettings = await prisma.seoSettings.findFirst();
  const seoData = {
    metaTitle: "360 Wraps Nagercoil | PPF, Wraps & Detailing",
    metaDescription:
      "360 Wraps Nagercoil — premium PPF, vinyl wraps, ceramic coating, graphics kits and detailing for cars and bikes in Tamil Nadu.",
    ogTitle: "360 Wraps Nagercoil",
    ogDescription: "Premium vehicle protection and customization studio. PPF, wraps, ceramic coating and more.",
  };
  if (seoSettings) await prisma.seoSettings.update({ where: { id: seoSettings.id }, data: seoData });
  else await prisma.seoSettings.create({ data: seoData });

  await prisma.socialMedia.upsert({
    where: { platform: "WHATSAPP" },
    update: { url: `https://wa.me/${WHATSAPP_NUMBER}`, status: "PUBLISHED" },
    create: { platform: "WHATSAPP", url: `https://wa.me/${WHATSAPP_NUMBER}`, order: 1, status: "PUBLISHED" },
  });

  console.log("Seeded singletons: WebsiteSettings, ContactInfo, AboutContent, SiteStatistic, SeoSettings, SocialMedia.");
}

async function seedHeroSlides() {
  if ((await prisma.heroSlide.count()) > 0) return;
  const images = [
    "images/slider/slider.jpeg",
    "images/slider/slider1.jpeg",
    "images/slider/slider2.jpeg",
    "images/slider/slider3.jpeg",
    "images/slider/slider4.jpeg",
    "images/slider/slider5.jpeg",
    "images/slider/slider6.jpeg",
  ];
  await prisma.heroSlide.createMany({
    data: images.map((image, index) => ({
      title: "360 WRAPS",
      subtitle: "Premium PPF · Vinyl Wraps · Ceramic Coating · Detailing",
      image,
      ctaText: "Book a Consultation",
      ctaLink: "contact.html",
      order: index + 1,
      status: "PUBLISHED",
    })),
  });
  console.log(`Seeded ${images.length} HeroSlides.`);
}

async function seedFounder() {
  if ((await prisma.founder.count()) > 0) return;
  await prisma.founder.create({
    data: {
      name: "Aravind",
      title: "Founder",
      bio:
        "Since 2019, 360 Wraps Nagercoil has been dedicated to delivering premium vehicle protection and customization solutions. With a passion for perfection and attention to detail, we transform ordinary vehicles into extraordinary creations. With a deep passion for automotive aesthetics and protection, Aravind built 360 Wraps on the principle that every vehicle — whether a daily rider or a weekend supercar — deserves the same level of care and precision.",
      image: "images/founder/founder.jpeg",
      order: 1,
      status: "PUBLISHED",
    },
  });
  console.log("Seeded Founder.");
}

async function seedServices() {
  const services = [
    { slug: "paint-protection-film", name: "Paint Protection Film", image: "images/services/ppf.jpg", description: "Preserve your vehicle with premium, self-healing protection.", order: 1 },
    { slug: "vinyl-wraps", name: "Vinyl Wraps", image: "images/services/wrap.jpg", description: "Complete colour transformation with premium cast vinyl.", order: 2 },
    { slug: "graphics-kits", name: "Graphics Kits", image: "images/services/graphics.jpg", description: "Custom racing-inspired graphics packages built to stand out.", order: 3 },
    { slug: "ceramic-coating", name: "Ceramic Coating", image: "images/services/ceramic.jpg", description: "Long-lasting gloss and hydrophobic protection that lasts years.", order: 4 },
    { slug: "custom-paint", name: "Custom Paint", image: "images/services/custompaint.jpg", description: "Bespoke finishes and colour-shift paintwork by skilled hands.", order: 5 },
    { slug: "detailing", name: "Detailing", image: "images/services/detailing.jpg", description: "Meticulous interior and exterior detailing, inside and out.", order: 6 },
  ];
  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: service,
      create: { ...service, status: "PUBLISHED" },
    });
  }
  console.log(`Seeded ${services.length} Services.`);
}

async function seedPackages() {
  const packages = [
    { slug: "basic-package", name: "Basic", price: 4999, popular: false, features: ["Exterior Wash", "Interior Cleaning", "Wax Polish", "Tyre Dressing"] },
    { slug: "premium-package", name: "Premium", price: 19999, popular: true, features: ["Ceramic Coating", "Paint Correction", "Glass Treatment", "Interior Protection", "Wheel Cleaning"] },
    { slug: "ultimate-package", name: "Ultimate", price: 99999, popular: false, features: ["PPF Protection", "Ceramic Coating", "Interior Detailing", "Glass Protection", "Annual Maintenance"] },
  ];
  for (const pkg of packages) {
    await prisma.package.upsert({ where: { slug: pkg.slug }, update: pkg, create: { ...pkg, status: "PUBLISHED" } });
  }
  console.log(`Seeded ${packages.length} Packages.`);
}

async function seedFaqs() {
  if ((await prisma.fAQ.count()) > 0) return;
  const faqs = [
    { question: "How long does PPF last?", answer: "Premium paint protection films generally last between 5 to 10 years depending on maintenance and driving conditions.", order: 1 },
    { question: "Is ceramic coating better than PPF?", answer: "PPF provides physical protection, whereas ceramic coating enhances gloss and hydrophobic properties.", order: 2 },
    { question: "How long does a vinyl wrap last?", answer: "A premium wrap can last between 5 to 7 years with proper care.", order: 3 },
  ];
  await prisma.fAQ.createMany({ data: faqs.map((f) => ({ ...f, status: "PUBLISHED" })) });
  console.log(`Seeded ${faqs.length} FAQs.`);
}

async function seedTestimonials() {
  if ((await prisma.testimonial.count()) > 0) return;
  const testimonials = [
    { name: "Arjun Kumar", role: "BMW M340i Owner", text: "Exceptional workmanship and attention to detail. The transformation exceeded my expectations.", rating: 5, image: "images/customers/customer1.jpg", order: 1 },
    { name: "Rahul S", role: "Yamaha R15 Owner", text: "Premium quality wrap installation with excellent finish.", rating: 5, image: "images/customers/customer2.jpg", order: 2 },
    { name: "Vishnu Raj", role: "Virtus GT Owner", text: "Very professional team with outstanding service.", rating: 5, image: "images/customers/customer3.jpg", order: 3 },
  ];
  await prisma.testimonial.createMany({ data: testimonials.map((t) => ({ ...t, status: "PUBLISHED" })) });
  console.log(`Seeded ${testimonials.length} Testimonials.`);
}

async function seedBlogs() {
  const categories = ["Paint Protection Film", "Wraps", "Care Tips"];
  const categoryIds = {};
  for (const name of categories) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const category = await prisma.blogCategory.upsert({
      where: { slug },
      update: { name },
      create: { name, slug, status: "PUBLISHED" },
    });
    categoryIds[name] = category.id;
  }

  const blogs = [
    { slug: "ppf-vs-ceramic-coating", title: "PPF vs Ceramic Coating: Which One Should You Choose?", readTime: "5 Min Read", image: "images/blogs/blog1.jpg", isFeatured: true, category: "Paint Protection Film", order: 1 },
    { slug: "top-wrap-colors-2026", title: "Top Wrap Colors For 2026", readTime: "3 Min Read", image: "images/blogs/blog2.jpg", isFeatured: false, category: "Wraps", order: 2 },
    { slug: "how-to-maintain-vinyl-wraps", title: "How To Maintain Vinyl Wraps", readTime: "4 Min Read", image: "images/blogs/blog3.jpg", isFeatured: false, category: "Care Tips", order: 3 },
  ];
  for (const blog of blogs) {
    const { category, ...data } = blog;
    await prisma.blog.upsert({
      where: { slug: blog.slug },
      update: { ...data, categoryId: categoryIds[category], publishedAt: new Date() },
      create: { ...data, categoryId: categoryIds[category], publishedAt: new Date(), status: "PUBLISHED" },
    });
  }
  console.log(`Seeded ${blogs.length} Blogs with ${categories.length} categories.`);
}

async function seedBikeBrands() {
  const brands = [
    { name: "Yamaha", slug: "yamaha", logo: "images/logos/yamaha.png", order: 1, models: [["r15", "R15"], ["mt15", "MT15"], ["aerox", "Aerox"]] },
    { name: "KTM", slug: "ktm", logo: "images/logos/ktm.png", order: 2, models: [["duke390", "Duke 390"], ["rc390", "RC390"], ["adv390", "ADV390"]] },
    { name: "BMW Motorrad", slug: "bmw-motorrad", logo: "images/logos/bmw.png", order: 3, models: [["s1000rr", "S1000RR"], ["m1000rr", "M1000RR"]] },
    { name: "Kawasaki", slug: "kawasaki", logo: "images/logos/kawasaki.png", order: 4, models: [["zx10r", "Ninja ZX10R"], ["zx6r", "ZX6R"]] },
    { name: "Ducati", slug: "ducati", logo: "images/logos/ducati.png", order: 5, models: [["panigale", "Panigale"]] },
    { name: "Royal Enfield", slug: "royal-enfield", logo: "images/logos/royalenfield.png", order: 6, models: [["himalayan", "Himalayan"], ["gt650", "GT650"]] },
  ];

  for (const brand of brands) {
    const { models, ...brandData } = brand;
    const saved = await prisma.bikeBrand.upsert({
      where: { slug: brand.slug },
      update: brandData,
      create: { ...brandData, status: "PUBLISHED" },
    });
    for (const [index, [slug, name]] of models.entries()) {
      await prisma.bikeModel.upsert({
        where: { bikeBrandId_slug: { bikeBrandId: saved.id, slug } },
        update: { name, order: index + 1 },
        create: { name, slug, order: index + 1, bikeBrandId: saved.id, status: "PUBLISHED" },
      });
    }
  }
  console.log(`Seeded ${brands.length} BikeBrands with models.`);
}

async function seedCarBrands() {
  const brands = [
    { name: "BMW", slug: "bmw", logo: "images/logos/bmw.png", order: 1, models: [["m340i", "M340i"], ["x5", "X5"], ["3series", "3 Series"]] },
    { name: "Porsche", slug: "porsche", logo: "images/logos/porsche.png", order: 2, models: [["porsche911", "911"], ["cayenne", "Cayenne"], ["macan", "Macan"]] },
    { name: "Toyota", slug: "toyota", logo: "images/logos/toyota.png", order: 3, models: [["fortuner", "Fortuner"], ["innova", "Innova"]] },
    { name: "Volkswagen", slug: "volkswagen", logo: "images/logos/vw.png", order: 4, models: [["polo", "Polo"], ["virtus", "Virtus"], ["taigun", "Taigun"]] },
    { name: "Hyundai", slug: "hyundai", logo: "images/logos/hyundai.png", order: 5, models: [["i20", "i20"], ["creta", "Creta"], ["venue", "Venue"]] },
    { name: "Honda", slug: "honda", logo: "images/logos/honda.png", order: 6, models: [["city", "City"], ["amaze", "Amaze"], ["elevate", "Elevate"]] },
  ];

  for (const brand of brands) {
    const { models, ...brandData } = brand;
    const saved = await prisma.carBrand.upsert({
      where: { slug: brand.slug },
      update: brandData,
      create: { ...brandData, status: "PUBLISHED" },
    });
    for (const [index, [slug, name]] of models.entries()) {
      await prisma.carModel.upsert({
        where: { carBrandId_slug: { carBrandId: saved.id, slug } },
        update: { name, order: index + 1 },
        create: { name, slug, order: index + 1, carBrandId: saved.id, status: "PUBLISHED" },
      });
    }
  }
  console.log(`Seeded ${brands.length} CarBrands with models.`);
}

// Mirrors window.MODEL_GALLERIES from js/model-galleries.js — every model's
// project photos, migrated 1:1 so gallery.html can filter Gallery rows by
// `brandModel` (slug) instead of looking up a hardcoded JS object.
const MODEL_GALLERIES = {
  r15: { type: "BIKE", images: ["images/bikes/r15/r15.jpg.jpeg", "images/bikes/r15/r15-1.jpeg", "images/bikes/r15/r15-2.jpeg", "images/bikes/r15/r15-3.jpeg", "images/bikes/r15/r15-4.jpeg", "images/bikes/r15/r15-6.jpeg", "images/bikes/r15/r15-7.jpeg"] },
  mt15: { type: "BIKE", images: ["images/gallery/gallery31.jpeg", "images/gallery/gallery32.jpeg", "images/gallery/gallery33.jpeg", "images/gallery/gallery34.jpeg"] },
  aerox: { type: "BIKE", images: ["images/gallery/gallery36.jpeg", "images/gallery/gallery37.jpeg", "images/gallery/gallery38.jpeg"] },
  duke390: { type: "BIKE", images: ["images/gallery/gallery39.jpeg", "images/gallery/gallery41.jpeg", "images/gallery/gallery42.jpeg", "images/gallery/gallery43.jpeg"] },
  rc390: { type: "BIKE", images: ["images/bikes/RC/RC.jpg.jpeg", "images/bikes/RC/RC1.jpg.jpeg", "images/bikes/RC/RC2.jpg.jpeg", "images/bikes/RC/rc3.jpeg", "images/bikes/RC/rc4.jpeg", "images/bikes/RC/rc5.jpeg"] },
  adv390: { type: "BIKE", images: ["images/gallery/gallery44.jpeg", "images/gallery/gallery46.jpeg", "images/gallery/gallery47.jpeg", "images/gallery/gallery48.jpeg"] },
  s1000rr: { type: "BIKE", images: ["images/bikes/S1000RR/s1000RR.jpeg", "images/bikes/S1000RR/s1000RR-1.jpeg", "images/gallery/gallery49.jpeg", "images/gallery/gallery51.jpeg"] },
  m1000rr: { type: "BIKE", images: ["images/gallery/gallery52.jpeg", "images/gallery/gallery53.jpeg", "images/gallery/gallery54.jpeg"] },
  zx10r: { type: "BIKE", images: ["images/gallery/gallery55.jpeg", "images/gallery/gallery56.jpeg", "images/gallery/gallery57.jpeg"] },
  zx6r: { type: "BIKE", images: ["images/gallery/gallery58.jpeg", "images/gallery/gallery59.jpeg"] },
  panigale: { type: "BIKE", images: ["images/gallery/gallery60.jpeg", "images/gallery/gallery61.jpeg", "images/gallery/gallery62.jpeg"] },
  himalayan: { type: "BIKE", images: ["images/gallery/gallery63.jpeg", "images/gallery/gallery64.jpeg", "images/gallery/gallery65.jpeg"] },
  gt650: { type: "BIKE", images: ["images/gallery/gallery66.jpeg", "images/gallery/gallery67.jpeg", "images/gallery/gallery68.jpeg"] },
  m340i: { type: "CAR", images: ["images/cars/bmw/bmw.jpg", "images/cars/bmw/bmw2.jpeg", "images/cars/bmw/bmw3.jpeg", "images/cars/bmw/bmw4.jpeg", "images/cars/bmw/bmw5.jpeg"] },
  x5: { type: "CAR", images: ["images/gallery/gallery1.jpg", "images/gallery/gallery2.jpeg", "images/gallery/gallery3.jpeg"] },
  "3series": { type: "CAR", images: ["images/gallery/gallery4.jpeg", "images/gallery/gallery5.jpeg", "images/gallery/gallery6.jpeg"] },
  porsche911: { type: "CAR", images: ["images/cars/porsche/porsche.jpeg", "images/cars/porsche/porsche1.jpeg", "images/cars/porsche/porsche2.jpeg", "images/cars/porsche/porsche3.jpeg"] },
  cayenne: { type: "CAR", images: ["images/cars/porsche/porsche4.jpeg", "images/cars/porsche/porsche5.jpeg", "images/cars/porsche/porsche6.jpeg"] },
  macan: { type: "CAR", images: ["images/cars/porsche/porsche7.jpeg", "images/cars/porsche/porsche8.jpeg", "images/cars/porsche/porsche9.jpeg", "images/cars/porsche/porsche10.jpeg"] },
  fortuner: { type: "CAR", images: ["images/cars/fortuner/fortuner.jpeg", "images/cars/fortuner/fortuner1.jpeg", "images/cars/fortuner/fortuner2.jpeg", "images/cars/fortuner/fortuner3.jpeg", "images/cars/fortuner/fortuner4.jpeg", "images/cars/fortuner/fortuner5.jpeg", "images/cars/fortuner/fortuner6.jpeg", "images/cars/fortuner/fortuner7.jpeg", "images/cars/fortuner/fortuner8.jpeg", "images/cars/fortuner/fortuner9.jpeg"] },
  innova: { type: "CAR", images: ["images/gallery/gallery69.jpeg", "images/gallery/gallery70.jpeg", "images/gallery/gallery71.jpeg"] },
  polo: { type: "CAR", images: ["images/cars/polo/polo.jpeg", "images/cars/polo/polo1.jpeg", "images/cars/polo/polo2.jpeg", "images/cars/polo/polo3.jpeg", "images/cars/polo/POLO13.jpeg", "images/cars/polo/POLO14.jpeg", "images/cars/polo/POLO15.jpeg", "images/cars/polo/POLO16.jpeg"] },
  virtus: { type: "CAR", images: ["images/gallery/gallery35.jpeg", "images/gallery/gallery72.jpeg", "images/gallery/gallery73.jpeg", "images/gallery/gallery74.jpeg"] },
  taigun: { type: "CAR", images: ["images/gallery/gallery75.jpeg", "images/gallery/gallery76.jpeg", "images/gallery/gallery77.jpeg"] },
  i20: { type: "CAR", images: ["images/cars/i20/i20.jpeg", "images/cars/i20/i20-1.jpeg", "images/cars/i20/i20-2.jpeg", "images/cars/i20/i20-3.jpeg", "images/cars/i20/i20-4.jpeg", "images/cars/i20/i20-5.jpeg"] },
  creta: { type: "CAR", images: ["images/gallery/gallery78.jpeg", "images/gallery/gallery7.jpeg", "images/gallery/gallery8.jpeg"] },
  venue: { type: "CAR", images: ["images/gallery/gallery9.jpeg", "images/gallery/gallery10.jpeg"] },
  city: { type: "CAR", images: ["images/cars/Honda city/honda-city.jpeg", "images/cars/Honda city/honda-city1.jpeg", "images/cars/Honda city/honda-city2.jpeg", "images/cars/Honda city/honda-city3.jpeg", "images/cars/Honda city/honda-city4.jpeg", "images/cars/Honda city/honda-city5.jpeg", "images/cars/Honda city/honda-city6.jpeg", "images/cars/Honda city/honda-city7.jpeg", "images/cars/Honda city/honda-city8.jpeg", "images/cars/Honda city/honda-city9.jpeg"] },
  amaze: { type: "CAR", images: ["images/gallery/gallery11.jpeg", "images/gallery/gallery12.jpeg", "images/gallery/gallery13.jpeg"] },
  elevate: { type: "CAR", images: ["images/gallery/gallery14.jpeg", "images/gallery/gallery16.jpeg", "images/gallery/gallery17.jpeg"] },
};

// The hand-picked "Featured Projects" rows from index.html / bikes.html / cars.html.
const FEATURED_IMAGES = {
  "images/projects/bmw.jpg": "BMW M340i — Satin Black Complete Wrap",
  "images/projects/r15.jpg": "Yamaha R15 — Monster Energy Graphics Kit",
  "images/projects/virtus.jpg": "Virtus GT — XPEL Paint Protection Film",
  "images/bikes/s1000rr.jpg": "BMW S1000RR — Satin Grey Full Wrap",
  "images/bikes/adv390.jpg": "KTM ADV390 — Rally Edition Graphics",
  "images/cars/bmw/bmw.jpg": "BMW M340i — Satin Black Complete Wrap",
  "images/cars/porsche/porsche1.jpeg": "Porsche — Gloss Red Full Wrap",
};

async function seedGallery() {
  if ((await prisma.gallery.count()) > 0) return;

  const seen = new Set();
  const rows = [];
  let order = 1;

  for (const [brandModel, model] of Object.entries(MODEL_GALLERIES)) {
    for (const image of model.images) {
      if (seen.has(image)) continue;
      seen.add(image);
      rows.push({ image, type: model.type, brandModel, order: order++, status: "PUBLISHED" });
    }
  }

  // The three standalone "featured projects" images live outside any model's
  // folder (images/projects/*, images/bikes/s1000rr.jpg, images/cars/bmw/bmw.jpg)
  // — add them as their own rows, marked featured, with no brandModel match.
  for (const [image, caption] of Object.entries(FEATURED_IMAGES)) {
    if (seen.has(image)) continue;
    seen.add(image);
    const type = image.includes("/bikes/") ? "BIKE" : "CAR";
    rows.push({ image, type, caption, isFeatured: true, order: order++, status: "PUBLISHED" });
  }

  await prisma.gallery.createMany({ data: rows });
  console.log(`Seeded ${rows.length} Gallery images.`);
}

async function main() {
  await seedSingletons();
  await seedHeroSlides();
  await seedFounder();
  await seedServices();
  await seedPackages();
  await seedFaqs();
  await seedTestimonials();
  await seedBlogs();
  await seedBikeBrands();
  await seedCarBrands();
  await seedGallery();
  console.log("\nPublic content seed complete.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
