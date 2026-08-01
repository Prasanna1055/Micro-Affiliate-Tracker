const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') });

module.exports = {
  port: process.env.ANALYTICS_PORT || process.env.PORT || 4002,
  jwtSecret: process.env.JWT_SECRET || 'fallback-secret-key-2026',
  cookieName: process.env.COOKIE_NAME || 'maff_track',
};
