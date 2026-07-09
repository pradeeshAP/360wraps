/**
 * Wraps an async route handler so rejected promises are forwarded to
 * Express's error-handling middleware instead of needing a try/catch
 * in every controller.
 */
module.exports = function catchAsync(fn) {
  return function (req, res, next) {
    fn(req, res, next).catch(next);
  };
};
