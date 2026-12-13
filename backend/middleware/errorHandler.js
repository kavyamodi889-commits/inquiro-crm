/**
 * 404 Route Not Found Middleware
 */
function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    code: 'NOT_FOUND'
  });
}

/**
 * Centralized Application Error Handling Middleware
 */
function globalErrorHandler(err, req, res, next) {
  console.error(`[Server Error] ${new Date().toISOString()} - ${req.method} ${req.originalUrl}:`, err);

  const statusCode = err.status || err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  res.status(statusCode).json({
    success: false,
    message: err.message || 'An internal server error occurred. Please try again later.',
    code: err.code || 'INTERNAL_ERROR',
    ...(isProduction ? {} : { stack: err.stack })
  });
}

module.exports = {
  notFoundHandler,
  globalErrorHandler
};
