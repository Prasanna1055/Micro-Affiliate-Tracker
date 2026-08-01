const prisma = require('../prisma/client');

/**
 * Fetches link by slug with minimal projection for extreme performance.
 */
async function findActiveLinkBySlug(slug) {
  return prisma.link.findUnique({
    where: { slug },
    select: {
      id: true,
      destinationUrl: true,
      status: true,
      affiliateId: true,
    },
  });
}

/**
 * Asynchronously logs click to PostgreSQL.
 * Accepts pre-generated trackingToken to allow non-blocking redirect header flush.
 */
async function logClick({ linkId, ipAddress, userAgent, referer, trackingToken }) {
  return prisma.click.create({
    data: {
      linkId,
      ipAddress,
      userAgent,
      referer,
      trackingToken,
    },
    select: {
      id: true,
      trackingToken: true,
    },
  });
}

module.exports = { findActiveLinkBySlug, logClick };
