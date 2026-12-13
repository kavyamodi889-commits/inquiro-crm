const { body, param, query } = require('express-validator');

const ALLOWED_SERVICES = [
  'Website Development',
  'Web Application Development',
  'Software Development',
  'UI/UX Design',
  'Digital Marketing',
  'Other'
];

const ALLOWED_STATUSES = ['Pending', 'In Progress', 'Completed'];

/**
 * Customer Inquiry Submission Rules
 */
const createInquiryValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters.')
    .matches(/^[a-zA-Z\s.'-]+$/).withMessage('Name can only contain letters, spaces, dots, and hyphens.'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email address is required.')
    .isEmail().withMessage('Please provide a valid email address.')
    .isLength({ max: 150 }).withMessage('Email cannot exceed 150 characters.')
    .normalizeEmail(),

  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required.')
    .matches(/^(\+?\d{1,4}[-.\s]?)?(\(?\d{2,5}\)?[-.\s]?)?\d{3,5}[-.\s]?\d{3,5}$/)
    .withMessage('Please provide a valid phone number (7 to 20 digits, optional country code).')
    .isLength({ min: 7, max: 20 }).withMessage('Phone number must be between 7 and 20 characters.'),

  body('service')
    .trim()
    .notEmpty().withMessage('Please select a service category.')
    .isIn(ALLOWED_SERVICES).withMessage(`Service must be one of: ${ALLOWED_SERVICES.join(', ')}`),

  body('message')
    .trim()
    .notEmpty().withMessage('Please provide details about your inquiry.')
    .isLength({ min: 10, max: 2000 }).withMessage('Inquiry message must be between 10 and 2000 characters.')
];

/**
 * Status Update Rules
 */
const updateStatusValidator = [
  param('id')
    .isInt({ min: 1 }).withMessage('Invalid inquiry identifier.'),
  body('status')
    .trim()
    .notEmpty().withMessage('Status is required.')
    .isIn(ALLOWED_STATUSES).withMessage(`Status must be one of: ${ALLOWED_STATUSES.join(', ')}`)
];

/**
 * Parameter ID Validator
 */
const idParamValidator = [
  param('id')
    .isInt({ min: 1 }).withMessage('Valid numeric inquiry ID is required.')
];

module.exports = {
  ALLOWED_SERVICES,
  ALLOWED_STATUSES,
  createInquiryValidator,
  updateStatusValidator,
  idParamValidator
};
