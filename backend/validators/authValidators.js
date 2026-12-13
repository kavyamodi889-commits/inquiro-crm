const { body } = require('express-validator');

const loginValidator = [
  body('email')
    .trim()
    .notEmpty().withMessage('Administrator email or username is required.'),
  body('password')
    .notEmpty().withMessage('Password is required.')
];

module.exports = {
  loginValidator
};
