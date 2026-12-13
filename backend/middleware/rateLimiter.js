const rateLimit = require('express-rate-limit');

const isTestOrDev = process.env.NODE_ENV === 'test' || process.env.NODE_ENV === 'development';

/**
 * Sensitive Endpoint Limiter: Login Attempts
 * Limits IP to 10 attempts per 15 minutes in production (100 in dev/test) to prevent brute-force attacks
 */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isTestOrDev ? 100 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts from this IP. Please wait 15 minutes before trying again.',
    code: 'RATE_LIMIT_EXCEEDED'
  }
});

/**
 * Public Endpoint Limiter: Inquiry Submissions
 * Prevents automated form flooding (10 submissions per minute per IP, 50 in dev/test)
 */
const inquiryLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: isTestOrDev ? 50 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many inquiry submissions in a short period. Please wait a moment before submitting again.',
    code: 'RATE_LIMIT_EXCEEDED'
  }
});

module.exports = {
  loginLimiter,
  inquiryLimiter
};
