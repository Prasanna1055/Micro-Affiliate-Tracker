const crypto = require('crypto');
const prisma = require('../prisma/client');
const { trackingBaseUrl } = require('../config/env');

function generateShortSlug() {
  return crypto.randomBytes(4).toString('hex').slice(0, 7);
}

// POST /api/links
async function createLink(req, res, next) {
  try {
    const { destinationUrl, title, customSlug, commissionRate, affiliateId } = req.body;

    if (!destinationUrl) {
      return res.status(400).json({ error: 'Destination URL is required' });
    }

    // Determine target affiliate ID
    let targetAffiliateId = req.user.id;
    if (req.user.role === 'ADMIN' && affiliateId) {
      targetAffiliateId = affiliateId;
    }

    // Determine slug
    let slug = (customSlug || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!slug) {
      slug = generateShortSlug();
    }

    // Check slug uniqueness
    const existing = await prisma.link.findUnique({ where: { slug } });
    if (existing) {
      return res.status(409).json({ error: `Slug '${slug}' is already taken. Choose another custom slug or leave blank.` });
    }

    // Link commission rate (if specified) or null to default to user's default rate
    const linkCommission = commissionRate ? parseFloat(commissionRate) : null;

    const link = await prisma.link.create({
      data: {
        slug,
        destinationUrl,
        title: title || 'Untitled Campaign',
        commissionRate: linkCommission,
        affiliateId: targetAffiliateId,
        status: 'ACTIVE',
      },
      include: {
        affiliate: {
          select: { id: true, name: true, email: true, commissionRate: true },
        },
      },
    });

    const trackingUrl = `${trackingBaseUrl}/r/${link.slug}`;

    return res.status(201).json({
      message: 'Tracking link created successfully',
      link: {
        ...link,
        trackingUrl,
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/links
async function getLinks(req, res, next) {
  try {
    const isAffiliate = req.user.role === 'AFFILIATE';

    const whereClause = isAffiliate ? { affiliateId: req.user.id } : {};

    const links = await prisma.link.findMany({
      where: whereClause,
      include: {
        affiliate: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { clicks: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedLinks = links.map((l) => ({
      ...l,
      trackingUrl: `${trackingBaseUrl}/r/${l.slug}`,
      totalClicks: l._count.clicks,
    }));

    return res.json({ links: formattedLinks });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/links/:id
async function updateLink(req, res, next) {
  try {
    const { id } = req.params;
    const { title, destinationUrl, status, commissionRate } = req.body;

    const existing = await prisma.link.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Link not found' });
    }

    // Non-admin can only update their own link
    if (req.user.role !== 'ADMIN' && existing.affiliateId !== req.user.id) {
      return res.status(403).json({ error: 'Permission denied' });
    }

    const dataToUpdate = {};
    if (title !== undefined) dataToUpdate.title = title;
    if (destinationUrl !== undefined) dataToUpdate.destinationUrl = destinationUrl;
    if (status !== undefined && ['ACTIVE', 'PAUSED', 'ARCHIVED'].includes(status)) {
      dataToUpdate.status = status;
    }
    if (commissionRate !== undefined) {
      dataToUpdate.commissionRate = commissionRate ? parseFloat(commissionRate) : null;
    }

    const updated = await prisma.link.update({
      where: { id },
      data: dataToUpdate,
    });

    return res.json({
      message: 'Link updated successfully',
      link: {
        ...updated,
        trackingUrl: `${trackingBaseUrl}/r/${updated.slug}`,
      },
    });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/links/:id
async function deleteLink(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.link.findUnique({ where: { id } });

    if (!existing) {
      return res.status(404).json({ error: 'Link not found' });
    }

    if (req.user.role !== 'ADMIN' && existing.affiliateId !== req.user.id) {
      return res.status(403).json({ error: 'Permission denied' });
    }

    await prisma.link.delete({ where: { id } });

    return res.json({ message: 'Link deleted successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = { createLink, getLinks, updateLink, deleteLink };
