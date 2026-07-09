const prisma = require("../config/prisma");
const { createSingletonController } = require("../utils/crudFactory");

module.exports = createSingletonController(
  prisma.websiteSettings,
  {
    siteName: "360 Wraps Nagercoil",
    tagline: "Premium Vehicle Protection & Customization",
  },
  { imageFields: ["logo", "favicon"] }
);
