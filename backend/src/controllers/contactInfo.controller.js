const prisma = require("../config/prisma");
const { createSingletonController } = require("../utils/crudFactory");

module.exports = createSingletonController(prisma.contactInfo, {
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  workingHours: "",
});
