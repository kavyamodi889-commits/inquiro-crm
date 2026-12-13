const { validationResult } = require('express-validator');

/**
 * Validation Result Formatter Middleware
 * Intercepts express-validator errors and formats clean HTTP 422 JSON responses
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(err => ({
      field: err.path || err.param,
      message: err.msg,
      value: err.value
    }));

    return res.status(422).json({
      success: false,
      message: formattedErrors[0].message || 'Validation failed. Please review the provided inputs.',
      errors: formattedErrors
    });
  }
  next();
}

module.exports = {
  validate
};
