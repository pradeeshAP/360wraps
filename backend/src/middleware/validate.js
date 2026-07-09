const AppError = require("../utils/AppError");

/**
 * Validates req.body (or req.query/req.params) against a Zod schema and
 * replaces it with the parsed/coerced result. Validation failures become a
 * single 400 AppError with all field messages joined, instead of a raw Zod
 * stack trace.
 */
function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const message = result.error.issues.map((issue) => `${issue.path.join(".") || source}: ${issue.message}`).join("; ");
      return next(new AppError(message, 400));
    }
    req[source] = result.data;
    next();
  };
}

module.exports = validate;
