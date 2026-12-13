const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { requireAuth } = require('../middleware/authMiddleware');

/**
 * Protected Admin Endpoints: Dashboard Analytics & Activity
 */
router.get('/stats', requireAuth, dashboardController.getStats);
router.get('/recent-inquiries', requireAuth, dashboardController.getRecentInquiries);

module.exports = router;
