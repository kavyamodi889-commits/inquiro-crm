'use strict';
const express  = require('express');
const router   = express.Router();
const inquiryController = require('../controllers/inquiryController');
const { requireAuth }   = require('../middleware/authMiddleware');
const { validate }      = require('../middleware/validationMiddleware');
const { inquiryLimiter } = require('../middleware/rateLimiter');
const {
  createInquiryValidator,
  updateStatusValidator,
  idParamValidator
} = require('../validators/inquiryValidators');

/* ─── Public ─── */

/** POST /api/inquiries — submit a new inquiry */
router.post(
  '/',
  inquiryLimiter,
  createInquiryValidator,
  validate,
  inquiryController.submitInquiry
);

/** POST /api/inquiries/track — customer status self-lookup */
router.post('/track', inquiryController.trackInquiry);

/* ─── Admin-protected ─── */

router.get('/',    requireAuth, inquiryController.getInquiries);
router.get('/:id', requireAuth, idParamValidator, validate, inquiryController.getInquiryById);
router.patch(
  '/:id/status',
  requireAuth,
  updateStatusValidator,
  validate,
  inquiryController.updateInquiryStatus
);
router.delete('/:id', requireAuth, idParamValidator, validate, inquiryController.deleteInquiry);

module.exports = router;
