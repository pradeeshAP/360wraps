const prisma = require("../config/prisma");
const { createSingletonController } = require("../utils/crudFactory");

module.exports = createSingletonController(
  prisma.seoSettings,
  {
    metaTitle: "360 Wraps Nagercoil",
    metaDescription: "Premium Vehicle Protection & Customization",
  },
  { imageFields: ["ogImage"] }
);
