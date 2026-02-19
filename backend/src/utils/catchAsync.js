/**
 * Wraps async route handlers so rejected promises are passed to Express error middleware.
 * Prevents unhandled rejections from crashing the server.
 */
export const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
