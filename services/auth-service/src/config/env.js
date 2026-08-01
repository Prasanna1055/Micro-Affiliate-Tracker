const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') });

module.exports = {
  port: process.env.AUTH_PORT || process.env.PORT || 4000,
  jwtSecret: process.env.JWT_SECRET || 'fallback-secret-key-2026',
  jwtExpiresIn: '7d',
  trackingBaseUrl: process.env.TRACKING_BASE_URL || 'http://localhost:4001',
};
