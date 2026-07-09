const { z } = require("zod");

const slug = z
  .string()
  .trim()
  .min(1, "Slug is required.")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase, alphanumeric, and hyphen-separated.");

const publishStatus = z.enum(["DRAFT", "PUBLISHED"]).optional();

const reorderSchema = z.object({
  items: z
    .array(z.object({ id: z.string().uuid(), order: z.coerce.number().int() }))
    .min(1, "items must contain at least one entry."),
});

const heroSlideCreate = z.object({
  title: z.string().trim().min(1, "Title is required."),
  subtitle: z.string().trim().optional(),
  image: z.string().trim().min(1, "Image is required."),
  ctaText: z.string().trim().optional(),
  ctaLink: z.string().trim().optional(),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const heroSlideUpdate = heroSlideCreate.partial();

const founderCreate = z.object({
  name: z.string().trim().min(1, "Name is required."),
  title: z.string().trim().min(1, "Title is required."),
  bio: z.string().trim().min(1, "Bio is required."),
  image: z.string().trim().min(1, "Image is required."),
  facebook: z.string().trim().optional(),
  youtube: z.string().trim().optional(),
  linkedin: z.string().trim().optional(),
  instagram: z.string().trim().optional(),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const founderUpdate = founderCreate.partial();

const serviceCategoryCreate = z.object({
  name: z.string().trim().min(1, "Name is required."),
  slug,
  description: z.string().trim().optional(),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const serviceCategoryUpdate = serviceCategoryCreate.partial();

const serviceCreate = z.object({
  slug,
  name: z.string().trim().min(1, "Name is required."),
  image: z.string().trim().min(1, "Image is required."),
  description: z.string().trim().min(1, "Description is required."),
  price: z.coerce.number().int().nonnegative().optional(),
  currency: z.string().trim().optional(),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
  categoryId: z.string().uuid().optional().nullable(),
});
const serviceUpdate = serviceCreate.partial();

const packageCreate = z.object({
  slug,
  name: z.string().trim().min(1, "Name is required."),
  price: z.coerce.number().int().nonnegative(),
  currency: z.string().trim().optional(),
  popular: z.coerce.boolean().optional(),
  features: z.array(z.string().trim()).optional(),
  status: publishStatus,
});
const packageUpdate = packageCreate.partial();

const faqCreate = z.object({
  question: z.string().trim().min(1, "Question is required."),
  answer: z.string().trim().min(1, "Answer is required."),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const faqUpdate = faqCreate.partial();

const testimonialCreate = z.object({
  name: z.string().trim().min(1, "Name is required."),
  role: z.string().trim().min(1, "Role is required."),
  text: z.string().trim().min(1, "Testimonial text is required."),
  rating: z.coerce.number().int().min(1, "Rating must be between 1 and 5.").max(5, "Rating must be between 1 and 5."),
  image: z.string().trim().optional().nullable(),
  isFeatured: z.coerce.boolean().optional(),
  status: publishStatus,
  order: z.coerce.number().int().optional(),
});
const testimonialUpdate = testimonialCreate.partial();

const teamMemberCreate = z.object({
  name: z.string().trim().min(1, "Name is required."),
  role: z.string().trim().min(1, "Role is required."),
  bio: z.string().trim().optional(),
  image: z.string().trim().optional().nullable(),
  facebook: z.string().trim().optional(),
  instagram: z.string().trim().optional(),
  linkedin: z.string().trim().optional(),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const teamMemberUpdate = teamMemberCreate.partial();

const blogCategoryCreate = z.object({
  name: z.string().trim().min(1, "Name is required."),
  slug,
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const blogCategoryUpdate = blogCategoryCreate.partial();

const blogCreate = z.object({
  slug,
  title: z.string().trim().min(1, "Title is required."),
  excerpt: z.string().trim().optional(),
  content: z.string().trim().optional(),
  readTime: z.string().trim().min(1, "Read time is required."),
  image: z.string().trim().min(1, "Image is required."),
  isFeatured: z.coerce.boolean().optional(),
  status: publishStatus,
  publishedAt: z.coerce.date().optional(),
  order: z.coerce.number().int().optional(),
  categoryId: z.string().uuid().optional().nullable(),
});
const blogUpdate = blogCreate.partial();

const founderFeatureCreate = z.object({
  title: z.string().trim().min(1, "Title is required."),
  description: z.string().trim().min(1, "Description is required."),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const founderFeatureUpdate = founderFeatureCreate.partial();

const aboutValueCreate = z.object({
  icon: z.string().trim().min(1, "Icon is required."),
  title: z.string().trim().min(1, "Title is required."),
  description: z.string().trim().min(1, "Description is required."),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const aboutValueUpdate = aboutValueCreate.partial();

const timelineItemCreate = z.object({
  year: z.string().trim().min(1, "Year is required."),
  title: z.string().trim().min(1, "Title is required."),
  description: z.string().trim().min(1, "Description is required."),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const timelineItemUpdate = timelineItemCreate.partial();

const whyChooseItemCreate = z.object({
  title: z.string().trim().min(1, "Title is required."),
  description: z.string().trim().min(1, "Description is required."),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const whyChooseItemUpdate = whyChooseItemCreate.partial();

const partnerLogoCreate = z.object({
  name: z.string().trim().min(1, "Name is required."),
  logo: z.string().trim().min(1, "Logo is required."),
  category: z.string().trim().min(1, "Category is required."),
  order: z.coerce.number().int().optional(),
  status: publishStatus,
});
const partnerLogoUpdate = partnerLogoCreate.partial();

module.exports = {
  slug,
  publishStatus,
  reorderSchema,
  heroSlideCreate,
  heroSlideUpdate,
  founderCreate,
  founderUpdate,
  serviceCategoryCreate,
  serviceCategoryUpdate,
  serviceCreate,
  serviceUpdate,
  packageCreate,
  packageUpdate,
  faqCreate,
  faqUpdate,
  testimonialCreate,
  testimonialUpdate,
  teamMemberCreate,
  teamMemberUpdate,
  blogCategoryCreate,
  blogCategoryUpdate,
  blogCreate,
  blogUpdate,
  founderFeatureCreate,
  founderFeatureUpdate,
  aboutValueCreate,
  aboutValueUpdate,
  timelineItemCreate,
  timelineItemUpdate,
  whyChooseItemCreate,
  whyChooseItemUpdate,
  partnerLogoCreate,
  partnerLogoUpdate,
};
