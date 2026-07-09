const { z } = require("zod");

// Every secret/config value this app actually reads from process.env (see
// .env.example), validated up front so a misconfigured deploy fails loudly
// at boot with one clear message — not as a confusing 500 the first time
// some unrelated request happens to touch the missing value (the previous
// behavior: DATABASE_URL only warned, JWT secrets were only checked lazily
// on first sign/verify call via jwt.js's requireSecret()).
const numericString = (fallback) =>
  z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === "" ? fallback : Number(v)))
    .pipe(z.number({ message: "must be a number" }).int().positive());

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: numericString(5000),
    LOG_LEVEL: z.enum(["error", "warn", "info", "debug"]).optional(),

    DATABASE_URL: z.string().trim().min(1, "is required — paste your Postgres connection string into backend/.env"),

    CORS_ORIGIN: z.string().trim().optional(),

    // A short/guessable JWT secret is brute-forceable; 32 chars is the
    // generally-recommended floor for an HMAC signing secret.
    JWT_SECRET: z.string().min(32, "must be at least 32 characters — generate one with `openssl rand -hex 32`"),
    JWT_REFRESH_SECRET: z.string().min(32, "must be at least 32 characters — generate one with `openssl rand -hex 32`"),
    JWT_EXPIRES_IN: z.string().trim().optional(),
    JWT_REFRESH_EXPIRES_IN: z.string().trim().optional(),

    BCRYPT_SALT_ROUNDS: numericString(12),

    LOGIN_RATE_LIMIT_WINDOW_MS: numericString(900000),
    LOGIN_RATE_LIMIT_MAX: numericString(10),
    ACCOUNT_LOCK_MAX_ATTEMPTS: numericString(5),
    ACCOUNT_LOCK_DURATION_MS: numericString(900000),
    PASSWORD_RESET_EXPIRES_MIN: numericString(15),
    RATE_LIMIT_WINDOW_MS: numericString(900000),
    RATE_LIMIT_MAX: numericString(100),

    CLOUDINARY_CLOUD_NAME: z.string().trim().optional(),
    CLOUDINARY_API_KEY: z.string().trim().optional(),
    CLOUDINARY_API_SECRET: z.string().trim().optional(),
  })
  .superRefine((env, ctx) => {
    if (env.JWT_SECRET === env.JWT_REFRESH_SECRET) {
      ctx.addIssue({
        code: "custom",
        path: ["JWT_REFRESH_SECRET"],
        message: "must be different from JWT_SECRET — using the same secret for both lets a leaked access token be replayed as a refresh token",
      });
    }
    // The permissive `origin: true` CORS fallback (app.js) exists purely as
    // a local-dev convenience and reflects any requesting origin — fine on
    // a laptop, a real misconfiguration on a public production API.
    if (env.NODE_ENV === "production" && !env.CORS_ORIGIN) {
      ctx.addIssue({
        code: "custom",
        path: ["CORS_ORIGIN"],
        message: "is required in production — without it the API falls back to reflecting any origin (CORS effectively disabled)",
      });
    }
    const cloudinaryFields = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];
    const cloudinarySet = cloudinaryFields.filter((f) => env[f]);
    if (cloudinarySet.length > 0 && cloudinarySet.length < cloudinaryFields.length) {
      ctx.addIssue({
        code: "custom",
        path: ["CLOUDINARY_CLOUD_NAME"],
        message: "Cloudinary is partially configured — set all three of CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET, or none (image upload will just be disabled with a clear 503)",
      });
    }
  });

/**
 * Validates process.env against envSchema. Exits the process with a clear,
 * itemized error list on failure — called once at the very top of
 * server.js, before the Express app starts listening, so a bad deploy
 * never accepts a single request.
 */
function validateEnv() {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error("\n✖ Invalid environment configuration — refusing to start.\n");
    for (const issue of result.error.issues) {
      console.error(`  ${issue.path.join(".") || "(root)"}: ${issue.message}`);
    }
    console.error("\nSee backend/.env.example for the full list of expected variables.\n");
    process.exit(1);
  }
  return result.data;
}

module.exports = validateEnv;
