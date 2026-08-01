const express = require('express');
const { getAdminAnalytics, getAffiliateAnalytics } = require('../controllers/analytics.controller');
const { trackConversion, getEmbeddablePixel, updateConversionStatus } = require('../controllers/conversion.controller');
const { createPayout, getPayouts, updatePayoutStatus } = require('../controllers/payout.controller');
const { authenticateToken, requireRole } = require('../middleware/auth.middleware');

const router = express.Router();

// 1. Public Conversion Tracking & Pixel Embed
router.post('/conversions/track', trackConversion);
router.get('/conversions/pixel.js', getEmbeddablePixel);

// 2. Protected Dashboard Analytics
router.get('/analytics/admin', authenticateToken, requireRole('ADMIN'), getAdminAnalytics);
router.get('/analytics/affiliate', authenticateToken, requireRole('AFFILIATE'), getAffiliateAnalytics);

// 3. Admin Conversion Management
router.patch('/conversions/:id/status', authenticateToken, requireRole('ADMIN'), updateConversionStatus);

// 4. Payout Management
router.get('/payouts', authenticateToken, getPayouts);
router.post('/payouts/create', authenticateToken, requireRole('ADMIN'), createPayout);
router.patch('/payouts/:id', authenticateToken, requireRole('ADMIN'), updatePayoutStatus);

module.exports = router;
