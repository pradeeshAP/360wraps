const { z } = require("zod");
const { publishStatus } = require("./content.schema");

const contactInfoUpdate = z.object({
  phone: z.string().trim().min(1).optional(),
  whatsapp: z.string().trim().min(1).optional(),
  email: z.string().trim().email().optional(),
  address: z.string().trim().min(1).optional(),
  workingHours: z.string().trim().min(1).optional(),
  mapEmbed: z.string().trim().optional().nullable(),
  isActive: z.coerce.boolean().optional(),
});

const socialMediaCreate = z.object({
  platform: z.enum(["INSTAGRAM", "FACEBOOK", "YOUTUBE", "TWITTER", "LINKEDIN", "TIKTOK", "WHATSAPP"], {
    message: "Invalid social platform.",
  }),
  url: z.string().trim().min(1, "URL is required."),
  icon: z.string().trim().optional(),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const socialMediaUpdate = socialMediaCreate.partial();

const websiteSettingsUpdate = z.object({
  siteName: z.string().trim().min(1).optional(),
  tagline: z.string().trim().min(1).optional(),
  logo: z.string().trim().optional().nullable(),
  favicon: z.string().trim().optional().nullable(),
  metaTitle: z.string().trim().optional().nullable(),
  metaDescription: z.string().trim().optional().nullable(),
  maintenanceMode: z.coerce.boolean().optional(),
});

const siteStatisticUpdate = z.object({
  vehiclesProtected: z.coerce.number().int().nonnegative().optional(),
  yearsExperience: z.coerce.number().int().nonnegative().optional(),
  happyClients: z.coerce.number().int().nonnegative().optional(),
  projectsCompleted: z.coerce.number().int().nonnegative().optional(),
});

const aboutContentUpdate = z.object({
  heading: z.string().trim().optional().nullable(),
  subheading: z.string().trim().optional().nullable(),
  missionTitle: z.string().trim().optional().nullable(),
  missionText: z.string().trim().optional().nullable(),
  visionTitle: z.string().trim().optional().nullable(),
  visionText: z.string().trim().optional().nullable(),
  image: z.string().trim().optional().nullable(),
});

// JSON-LD can legitimately be one schema object or an array of several
// (e.g. Organization + BreadcrumbList on the same page) — accept either.
const jsonLd = z
  .union([z.record(z.string(), z.any()), z.array(z.record(z.string(), z.any()))])
  .optional()
  .nullable();

const seoSettingsUpdate = z.object({
  siteUrl: z.string().trim().optional().nullable(),
  metaTitle: z.string().trim().optional().nullable(),
  metaDescription: z.string().trim().optional().nullable(),
  metaKeywords: z.string().trim().optional().nullable(),
  ogTitle: z.string().trim().optional().nullable(),
  ogDescription: z.string().trim().optional().nullable(),
  ogImage: z.string().trim().optional().nullable(),
  twitterCard: z.string().trim().optional().nullable(),
  canonicalUrl: z.string().trim().optional().nullable(),
  robotsTxt: z.string().trim().optional().nullable(),
  organizationSchema: jsonLd,
});

const seoPageUpdate = z.object({
  metaTitle: z.string().trim().optional().nullable(),
  metaDescription: z.string().trim().optional().nullable(),
  metaKeywords: z.string().trim().optional().nullable(),
  canonicalUrl: z.string().trim().optional().nullable(),
  robotsDirective: z.string().trim().optional().nullable(),
  ogTitle: z.string().trim().optional().nullable(),
  ogDescription: z.string().trim().optional().nullable(),
  ogImage: z.string().trim().optional().nullable(),
  ogType: z.string().trim().optional().nullable(),
  twitterCard: z.string().trim().optional().nullable(),
  structuredData: jsonLd,
  includeInSitemap: z.coerce.boolean().optional(),
  sitemapPriority: z.coerce.number().min(0).max(1).optional(),
  sitemapChangeFreq: z.enum(["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"]).optional(),
});

module.exports = {
  contactInfoUpdate,
  socialMediaCreate,
  socialMediaUpdate,
  websiteSettingsUpdate,
  siteStatisticUpdate,
  aboutContentUpdate,
  seoSettingsUpdate,
  seoPageUpdate,
};
