const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') });

module.exports = {
  port: process.env.TRACKING_PORT || process.env.PORT || 4001,
  cookieName: process.env.COOKIE_NAME || 'maff_track',
  cookieMaxAgeMs: (parseInt(process.env.COOKIE_MAX_AGE_DAYS, 10) || 30) * 24 * 60 * 60 * 1000,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
};
