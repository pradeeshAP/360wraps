const prisma = require("../config/prisma");
const { createSingletonController } = require("../utils/crudFactory");

module.exports = createSingletonController(prisma.siteStatistic, {
  vehiclesProtected: 0,
  yearsExperience: 0,
  happyClients: 0,
  projectsCompleted: 0,
});
