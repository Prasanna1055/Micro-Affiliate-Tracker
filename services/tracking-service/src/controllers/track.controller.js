const crypto = require('crypto');
const { findActiveLinkBySlug, logClick } = require('../services/click.service');
const { cookieName, cookieMaxAgeMs } = require('../config/env');

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || '127.0.0.1';
}

async function handleTrackRedirect(req, res, next) {
  try {
    const { slug } = req.params;

    const link = await findActiveLinkBySlug(slug);

    if (!link || link.status !== 'ACTIVE') {
      return res.status(404).send('Tracking link not found or inactive.');
    }

    // Generate token synchronously before redirecting so cookie is set in headers
    const trackingToken = crypto.randomUUID();

    res.cookie(cookieName, trackingToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: cookieMaxAgeMs,
      path: '/',
    });

    // High-speed 302 Redirect
    res.redirect(302, link.destinationUrl);

    // Fire-and-forget async click logging
    const ipAddress = getClientIp(req);
    const userAgent = req.headers['user-agent'] || null;
    const referer = req.headers['referer'] || null;

    logClick({ linkId: link.id, ipAddress, userAgent, referer, trackingToken }).catch(
      (err) => {
        console.error('[Click Logging Error]:', { slug, trackingToken, error: err.message });
      }
    );
  } catch (err) {
    next(err);
  }
}

module.exports = { handleTrackRedirect, getClientIp };
