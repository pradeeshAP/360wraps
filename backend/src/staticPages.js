const express = require("express");
const prisma = require("./config/prisma");
const catchAsync = require("./utils/catchAsync");
const { renderPage, PAGES } = require("./utils/seo");

const router = express.Router();

function pageRoute(slug) {
  return catchAsync(async (req, res) => {
    const html = await renderPage(slug);
    // Rendered fresh from the DB on every request (an admin's SEO/content
    // edit must show up immediately) — "no-cache" still lets the browser
    // keep a copy and revalidate via the auto-generated ETag (a 304 on an
    // unchanged page costs far less than a full re-fetch), it just never
    // skips the revalidation round-trip the way max-age would.
    res.set("Content-Type", "text/html; charset=utf-8").set("Cache-Control", "no-cache").send(html);
  });
}

router.get("/", pageRoute("home"));
// Every nav/footer "Home" link and the logo sitewide use the literal
// href="index.html" (not "/") — without this alias, every one of those
// clicks served the raw, un-rendered file straight off disk (the
// <!-- SEO_HEAD --> placeholder comment included), with no title, meta
// description, or OG tags at all. The home page's own canonical tag
// still correctly points to "/" regardless of which URL was requested,
// so this doesn't introduce a duplicate-content issue.
router.get("/index.html", pageRoute("home"));
router.get("/about.html", pageRoute("about"));
router.get("/bikes.html", pageRoute("bikes"));
router.get("/cars.html", pageRoute("cars"));
router.get("/gallery.html", pageRoute("gallery"));
router.get("/contact.html", pageRoute("contact"));

router.get(
  "/robots.txt",
  catchAsync(async (req, res) => {
    const settings = await prisma.seoSettings.findFirst();
    let body = settings?.robotsTxt;
    if (!body) {
      const siteUrl = settings?.siteUrl || `${req.protocol}://${req.get("host")}`;
      body = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl.replace(/\/$/, "")}/sitemap.xml\n`;
    }
    res.set("Content-Type", "text/plain; charset=utf-8").set("Cache-Control", "public, max-age=3600").send(body);
  })
);

router.get(
  "/sitemap.xml",
  catchAsync(async (req, res) => {
    const [pages, settings] = await Promise.all([
      prisma.seoPage.findMany({ where: { includeInSitemap: true }, orderBy: { sitemapPriority: "desc" } }),
      prisma.seoSettings.findFirst(),
    ]);
    const siteUrl = (settings?.siteUrl || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");

    const urls = pages
      .map((p) => {
        const def = PAGES[p.slug];
        if (!def) return "";
        const loc = def.path === "/" ? `${siteUrl}/` : `${siteUrl}${def.path}`;
        return (
          `  <url>\n` +
          `    <loc>${loc}</loc>\n` +
          `    <lastmod>${p.updatedAt.toISOString().slice(0, 10)}</lastmod>\n` +
          `    <changefreq>${p.sitemapChangeFreq}</changefreq>\n` +
          `    <priority>${p.sitemapPriority.toFixed(1)}</priority>\n` +
          `  </url>`
        );
      })
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
    res.set("Content-Type", "application/xml; charset=utf-8").set("Cache-Control", "public, max-age=3600").send(xml);
  })
);

module.exports = router;
