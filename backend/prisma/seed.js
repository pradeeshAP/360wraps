require("dotenv").config();

const prisma = require("../src/config/prisma");
const { hashPassword } = require("../src/utils/password");
const { generatePassword } = require("../src/utils/crypto");

async function main() {
  const { ADMIN_NAME, ADMIN_EMAIL } = process.env;

  if (!ADMIN_EMAIL) {
    console.error("[seed] ADMIN_EMAIL must be set in backend/.env before seeding.");
    process.exitCode = 1;
    return;
  }

  const existing = await prisma.admin.findUnique({ where: { email: ADMIN_EMAIL.toLowerCase() } });
  if (existing) {
    console.log(`[seed] Admin ${ADMIN_EMAIL} already exists — skipping (password left unchanged).`);
    return;
  }

  // Never hardcode a credential: use ADMIN_PASSWORD from the environment if
  // supplied, otherwise generate a strong random one and print it exactly
  // once — it is not stored anywhere in plaintext after this line runs.
  const generated = !process.env.ADMIN_PASSWORD;
  const plainPassword = process.env.ADMIN_PASSWORD || generatePassword();
  const password = await hashPassword(plainPassword);

  const admin = await prisma.admin.create({
    data: {
      name: ADMIN_NAME || "Super Admin",
      email: ADMIN_EMAIL.toLowerCase(),
      password,
      role: "SUPER_ADMIN",
    },
  });

  console.log(`[seed] Created Super Admin "${admin.name}" <${admin.email}>.`);
  if (generated) {
    console.log("[seed] No ADMIN_PASSWORD was set, so a random password was generated:");
    console.log(`[seed]   ${plainPassword}`);
    console.log("[seed] Save it now — it will not be shown again. Change it after first login.");
  }
}

main()
  .catch((err) => {
    console.error("[seed] Failed:", err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
