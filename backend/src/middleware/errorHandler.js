const multer = require("multer");
const { Prisma } = require("@prisma/client");
const AppError = require("../utils/AppError");
const logger = require("../utils/logger");

// Prisma's "can't reach / lost the connection to the database" family — these
// are transient infrastructure failures (e.g. a connection-pool hiccup),
// never the client's fault, so they must map to a 5xx (specifically 503,
// "try again") rather than a 4xx. A 4xx here would tell every retry-on-5xx
// client (including this app's own frontend) to give up immediately on what
// is actually a retryable condition.
const CONNECTIVITY_ERROR_CODES = new Set(["P1001", "P1002", "P1008", "P1009", "P1010", "P1011", "P1017"]);

function handlePrismaError(err) {
  if (CONNECTIVITY_ERROR_CODES.has(err.code)) {
    return new AppError("Database is temporarily unavailable. Please try again.", 503);
  }
  // Unique constraint violation
  if (err.code === "P2002") {
    const fields = err.meta?.target ? err.meta.target.join(", ") : "field";
    return new AppError(`A record with this ${fields} already exists.`, 409);
  }
  // Record not found
  if (err.code === "P2025") {
    return new AppError("The requested record was not found.", 404);
  }
  // Foreign key constraint failed
  if (err.code === "P2003") {
    return new AppError("This action references a record that does not exist.", 400);
  }
  return new AppError("Database request failed.", 400);
}

function handleJWTError() {
  return new AppError("Invalid authentication token. Please log in again.", 401);
}

function handleJWTExpiredError() {
  return new AppError("Your session has expired. Please log in again.", 401);
}

function handleMulterError(err) {
  return new AppError(`File upload error: ${err.message}`, 400);
}

/**
 * Central error-handling middleware. Must be registered last, after all
 * routes. Normalizes known error types (Prisma, JWT, Multer, AppError) into
 * a consistent JSON shape and only leaks stack traces outside production.
 */
module.exports = function errorHandler(err, req, res, next) {
  let error = err;

  if (error.name === "PrismaClientKnownRequestError" || error instanceof Prisma.PrismaClientKnownRequestError) {
    error = handlePrismaError(error);
  } else if (error instanceof Prisma.PrismaClientValidationError) {
    error = new AppError("Invalid data sent to the database.", 400);
  } else if (error instanceof Prisma.PrismaClientInitializationError) {
    error = new AppError("Could not connect to the database.", 503);
  } else if (error.name === "JsonWebTokenError") {
    error = handleJWTError();
  } else if (error.name === "TokenExpiredError") {
    error = handleJWTExpiredError();
  } else if (error instanceof multer.MulterError) {
    error = handleMulterError(error);
  } else if (error instanceof SyntaxError && error.status === 400 && "body" in req) {
    // Thrown by express.json()/express.urlencoded() on malformed request bodies.
    error = new AppError("Malformed request body. Please check your JSON syntax.", 400);
  }

  // Several ecosystem errors (body-parser, http-errors, etc.) reuse `.status`
  // to mean the numeric HTTP code — the opposite of AppError's `.status`,
  // which is the "fail"/"error" string. Never trust `.status` as that string
  // unless it explicitly came from our own AppError (isOperational === true).
  const rawCode = error.statusCode || error.status || 500;
  const statusCode = typeof rawCode === "number" && rawCode >= 100 && rawCode < 600 ? rawCode : 500;
  const isOperational = error.isOperational === true;
  const isClientError = statusCode < 500;
  const isDev = process.env.NODE_ENV === "development";
  const exposeMessage = isOperational || isClientError || isDev;

  if (!isOperational && !isClientError) {
    logger.error("UNEXPECTED ERROR:", err);
  } else if (statusCode >= 500) {
    logger.error(err.message);
  } else {
    logger.warn(`${req.method} ${req.originalUrl} -> ${statusCode}: ${error.message}`);
  }

  res.status(statusCode).json({
    status: isClientError ? "fail" : "error",
    message: exposeMessage ? error.message : "Something went wrong on our end.",
    ...(isDev && { stack: err.stack }),
  });
};
