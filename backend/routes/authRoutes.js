'use strict';
const express  = require('express');
const router   = express.Router();
const authController = require('../controllers/authController');
const { loginValidator } = require('../validators/authValidators');
const { validate }       = require('../middleware/validationMiddleware');
const { loginLimiter }   = require('../middleware/rateLimiter');
const { requireAuth }    = require('../middleware/authMiddleware');

// Public
router.post('/login',  loginLimiter, loginValidator, validate, authController.login);
router.post('/logout', authController.logout);
router.get('/me',      authController.getMe);

// Protected — must be logged in
router.patch('/change-password', requireAuth, authController.changePassword);

module.exports = router;
