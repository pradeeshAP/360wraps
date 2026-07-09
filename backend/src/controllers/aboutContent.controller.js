const prisma = require("../config/prisma");
const { createSingletonController } = require("../utils/crudFactory");

module.exports = createSingletonController(
  prisma.aboutContent,
  {
    heading: "About 360 Wraps Nagercoil",
    subheading: "Premium Vehicle Protection & Customization",
  },
  { imageFields: ["image"] }
);
