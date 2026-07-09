const express = require("express");

const router = express.Router();

// Health is mounted directly in app.js (ahead of the rate limiter), not here.
router.use("/auth", require("./auth.routes"));
router.use("/admins", require("./admin.routes"));
router.use("/audit-logs", require("./auditLog.routes"));
router.use("/uploads", require("./upload.routes"));

router.use("/hero-slides", require("./heroSlide.routes"));
router.use("/page-heroes", require("./pageHero.routes"));
router.use("/founders", require("./founder.routes"));
router.use("/service-categories", require("./serviceCategory.routes"));
router.use("/services", require("./service.routes"));
router.use("/packages", require("./package.routes"));
router.use("/faqs", require("./faq.routes"));
router.use("/gallery-categories", require("./galleryCategory.routes"));
router.use("/gallery-images", require("./gallery.routes"));
router.use("/bike-brands", require("./bikeBrand.routes"));
router.use("/bike-models", require("./bikeModel.routes"));
router.use("/car-brands", require("./carBrand.routes"));
router.use("/car-models", require("./carModel.routes"));
router.use("/testimonials", require("./testimonial.routes"));
router.use("/team-members", require("./teamMember.routes"));
router.use("/blog-categories", require("./blogCategory.routes"));
router.use("/blogs", require("./blog.routes"));
router.use("/contact-info", require("./contactInfo.routes"));
router.use("/social-media", require("./socialMedia.routes"));
router.use("/website-settings", require("./websiteSettings.routes"));
router.use("/seo-settings", require("./seoSettings.routes"));
router.use("/seo-pages", require("./seoPage.routes"));
router.use("/about-content", require("./aboutContent.routes"));
router.use("/site-statistics", require("./siteStatistic.routes"));
router.use("/offers", require("./offer.routes"));
router.use("/leads", require("./lead.routes"));
router.use("/enquiries", require("./enquiry.routes"));
router.use("/appointments", require("./appointment.routes"));
router.use("/founder-features", require("./founderFeature.routes"));
router.use("/about-values", require("./aboutValue.routes"));
router.use("/timeline-items", require("./timelineItem.routes"));
router.use("/why-choose-items", require("./whyChooseItem.routes"));
router.use("/partner-logos", require("./partnerLogo.routes"));

module.exports = router;
