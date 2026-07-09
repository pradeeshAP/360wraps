/**
 * Operational error — anything thrown intentionally (bad input, not found,
 * unauthorized, etc.) as opposed to an unexpected bug. The error handler
 * uses `isOperational` to decide whether to expose the message to the client.
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
