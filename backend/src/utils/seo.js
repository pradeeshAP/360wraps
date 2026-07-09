const fs = require("fs");
const path = require("path");
const prisma = require("../config/prisma");

// One level above backend/ — where index.html, about.html, etc. live.
const FRONTEND_ROOT = path.join(__dirname, "..", "..", "..");

const PAGES = {
  home: { file: "index.html", path: "/" },
  about: { file: "about.html", path: "/about.html" },
  bikes: { file: "bikes.html", path: "/bikes.html" },
  cars: { file: "cars.html", path: "/cars.html" },
  gallery: { file: "gallery.html", path: "/gallery.html" },
  contact: { file: "contact.html", path: "/contact.html" },
};

// Last-resort defaults if a SeoPage row is ever missing (shouldn't happen
// post-seed, but a request must never crash just because a row is gone) —
// the exact copy each page previously had hardcoded in its own <head>.
const FALLBACKS = {
  home: {
    title: "360 Wraps Nagercoil | PPF, Wraps & Detailing",
    description: "360 Wraps Nagercoil — premium PPF, vinyl wraps, ceramic coating, graphics kits and detailing for cars and bikes in Tamil Nadu.",
  },
  about: {
    title: "About Us | 360 Wraps Nagercoil",
    description: "Learn about 360 Wraps Nagercoil — our story, team, values and commitment to premium vehicle customization since 2019.",
  },
  bikes: {
    title: "Bike Collections | 360 Wraps Nagercoil",
    description: "Premium motorcycle wraps, graphics kits and PPF for Yamaha, KTM, BMW and more at 360 Wraps Nagercoil.",
  },
  cars: {
    title: "Car Collections | 360 Wraps Nagercoil",
    description: "Premium car wraps, PPF and ceramic coating for BMW, Porsche, Toyota and more at 360 Wraps Nagercoil.",
  },
  gallery: {
    title: "Gallery | 360 Wraps Nagercoil",
    description: "Browse our gallery of premium car and bike wraps, PPF installations and detailing projects at 360 Wraps Nagercoil.",
  },
  contact: {
    title: "Contact | 360 Wraps Nagercoil",
    description: "Contact 360 Wraps Nagercoil for PPF, vinyl wraps, ceramic coating and detailing. Get a free quote today.",
  },
};

function escapeAttr(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** Safe to embed inside a <script type="application/ld+json"> block — JSON.stringify alone doesn't escape `<`, so a string value containing "</script>" would otherwise terminate the tag early and let the rest of the page be parsed as HTML. */
function jsonLdSafe(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function buildAbsoluteUrl(siteUrl, urlPath) {
  if (!siteUrl) return null;
  const base = siteUrl.replace(/\/$/, "");
  return urlPath === "/" ? `${base}/` : `${base}${urlPath}`;
}

/** Merges a SeoPage row over sitewide SeoSettings, falling back to the page's hardcoded last-resort copy — never undefined/empty for title/description. */
function resolveSeoForPage(slug, page, settings) {
  const fallback = FALLBACKS[slug];
  const pagePath = PAGES[slug].path;
  const pick = (...vals) => vals.find((v) => v !== null && v !== undefined && v !== "");

  const title = pick(page?.metaTitle, settings?.metaTitle, fallback.title);
  const description = pick(page?.metaDescription, settings?.metaDescription, fallback.description);
  const absoluteUrl = buildAbsoluteUrl(settings?.siteUrl, pagePath);

  return {
    title,
    description,
    keywords: pick(page?.metaKeywords, settings?.metaKeywords, null),
    robots: pick(page?.robotsDirective, "index, follow"),
    canonicalUrl: pick(page?.canonicalUrl, absoluteUrl, null),
    // Prefer this page's own resolved title/description over the sitewide
    // og:title/og:description default — those sitewide fields only matter
    // as an ultimate fallback, which in practice never triggers since
    // `title`/`description` above already guarantee a non-empty value.
    ogTitle: pick(page?.ogTitle, title, settings?.ogTitle),
    ogDescription: pick(page?.ogDescription, description, settings?.ogDescription),
    ogImage: pick(page?.ogImage, settings?.ogImage, null),
    ogType: pick(page?.ogType, "website"),
    ogUrl: absoluteUrl,
    twitterCard: pick(page?.twitterCard, settings?.twitterCard, "summary_large_image"),
    structuredData: page?.structuredData || null,
    organizationSchema: settings?.organizationSchema || null,
  };
}

function buildHeadBlock(seo) {
  const tags = [];
  // Tried preloading the *real* dynamic hero image here (the home page's
  // actual LCP element, set as a CSS background by JS after the API
  // responds) — measured it directly with Lighthouse and it made LCP
  // *worse* (5.3s -> 9.5s), almost certainly from competing with the
  // existing static-fallback preload (index.html's own
  // <link rel="preload" ... slider.jpeg>) for fetchpriority=high
  // bandwidth/scheduling. Reverted. If revisiting, don't run both
  // high-priority preloads at once — pick one.
  tags.push(`<title>${escapeAttr(seo.title)}</title>`);
  tags.push(`<meta name="description" content="${escapeAttr(seo.description)}">`);
  if (seo.keywords) tags.push(`<meta name="keywords" content="${escapeAttr(seo.keywords)}">`);
  tags.push(`<meta name="robots" content="${escapeAttr(seo.robots)}">`);
  if (seo.canonicalUrl) tags.push(`<link rel="canonical" href="${escapeAttr(seo.canonicalUrl)}">`);

  tags.push(`<meta property="og:title" content="${escapeAttr(seo.ogTitle)}">`);
  tags.push(`<meta property="og:description" content="${escapeAttr(seo.ogDescription)}">`);
  tags.push(`<meta property="og:type" content="${escapeAttr(seo.ogType)}">`);
  if (seo.ogUrl) tags.push(`<meta property="og:url" content="${escapeAttr(seo.ogUrl)}">`);
  if (seo.ogImage) tags.push(`<meta property="og:image" content="${escapeAttr(seo.ogImage)}">`);

  tags.push(`<meta name="twitter:card" content="${escapeAttr(seo.twitterCard)}">`);
  tags.push(`<meta name="twitter:title" content="${escapeAttr(seo.ogTitle)}">`);
  tags.push(`<meta name="twitter:description" content="${escapeAttr(seo.ogDescription)}">`);
  if (seo.ogImage) tags.push(`<meta name="twitter:image" content="${escapeAttr(seo.ogImage)}">`);

  [seo.organizationSchema, seo.structuredData].filter(Boolean).forEach((block) => {
    tags.push(`<script type="application/ld+json">${jsonLdSafe(block)}</script>`);
  });

  return tags.join("\n    ");
}

// slug -> { expires, html }. A real Lighthouse run during the optimization
// pass measured ~2.1s server-response-time on this route with no caching —
// almost entirely the round trip to Supabase (ap-northeast-1) for two
// queries on every single request. 30s matches the TTL already used for
// public API GET responses elsewhere (routeFactory.js's publicCacheControl)
// — an admin's SEO edit shows up within 30s, not instantly, in exchange for
// skipping that round trip (and the disk read) on every repeat visit.
const pageCache = new Map();
const PAGE_CACHE_TTL_MS = 30000;

async function renderPage(slug) {
  const def = PAGES[slug];
  if (!def) throw new Error(`Unknown SEO page slug: ${slug}`);

  const cached = pageCache.get(slug);
  if (cached && cached.expires > Date.now()) return cached.html;

  const [html, page, settings] = await Promise.all([
    fs.promises.readFile(path.join(FRONTEND_ROOT, def.file), "utf8"),
    prisma.seoPage.findUnique({ where: { slug } }),
    prisma.seoSettings.findFirst(),
  ]);

  const seo = resolveSeoForPage(slug, page, settings);
  const rendered = html.replace("<!-- SEO_HEAD -->", buildHeadBlock(seo));
  pageCache.set(slug, { expires: Date.now() + PAGE_CACHE_TTL_MS, html: rendered });
  return rendered;
}

module.exports = { renderPage, resolveSeoForPage, buildHeadBlock, PAGES, FRONTEND_ROOT };
