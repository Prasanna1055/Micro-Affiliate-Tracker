const prisma = require('../prisma/client');
const { cookieName } = require('../config/env');

// POST /api/conversions/track (Public Webhook / Pixel Endpoint)
async function trackConversion(req, res, next) {
  try {
    const trackingToken = req.body.trackingToken || req.cookies[cookieName];
    const { orderId, orderValue } = req.body;

    if (!trackingToken) {
      return res.status(400).json({ error: 'Missing tracking token (cookie or trackingToken body parameter)' });
    }

    if (orderValue === undefined || isNaN(orderValue) || Number(orderValue) <= 0) {
      return res.status(400).json({ error: 'Valid orderValue (> 0) is required' });
    }

    // 1. Locate click record
    const click = await prisma.click.findUnique({
      where: { trackingToken },
      include: {
        link: {
          include: {
            affiliate: true,
          },
        },
        conversion: true,
      },
    });

    if (!click) {
      return res.status(404).json({ error: 'Tracking click not found for given token' });
    }

    // 2. Check for duplicate conversion on the same click
    if (click.conversion) {
      return res.status(409).json({
        error: 'Conversion already recorded for this click',
        conversionId: click.conversion.id,
      });
    }

    // 3. Deduplicate by orderId if provided
    if (orderId) {
      const existingOrderConversion = await prisma.conversion.findFirst({
        where: { orderId },
      });
      if (existingOrderConversion) {
        return res.status(409).json({
          error: `Conversion already recorded for orderId: ${orderId}`,
        });
      }
    }

    // 4. Calculate commission snapshot
    const numericOrderValue = parseFloat(orderValue);
    const effectiveCommissionRate =
      click.link.commissionRate !== null
        ? parseFloat(click.link.commissionRate)
        : click.link.affiliate.commissionRate !== null
        ? parseFloat(click.link.affiliate.commissionRate)
        : 10.00; // Default 10%

    const commissionAmount = (numericOrderValue * (effectiveCommissionRate / 100)).toFixed(2);

    // 5. Save conversion record
    const conversion = await prisma.conversion.create({
      data: {
        clickId: click.id,
        orderId: orderId || `ORD-${Date.now()}`,
        orderValue: numericOrderValue,
        commissionAmount: parseFloat(commissionAmount),
        status: 'APPROVED', // Auto-approved on valid webhook hit
      },
      include: {
        click: {
          include: {
            link: {
              select: { id: true, slug: true, title: true },
            },
          },
        },
      },
    });

    return res.status(201).json({
      message: 'Conversion successfully tracked & attributed',
      conversion: {
        id: conversion.id,
        orderId: conversion.orderId,
        orderValue: conversion.orderValue,
        commissionAmount: conversion.commissionAmount,
        status: conversion.status,
        affiliateId: click.link.affiliateId,
        linkSlug: click.link.slug,
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/conversions/pixel.js (Serves client snippet for e-commerce stores)
function getEmbeddablePixel(req, res) {
  const host = req.get('host') || 'localhost:4002';
  const protocol = req.protocol || 'http';
  const trackingEndpoint = `${protocol}://${host}/api/conversions/track`;

  const scriptSnippet = `
(function() {
  window.MicroAffiliate = {
    trackOrder: function(orderData) {
      if (!orderData || !orderData.orderValue) {
        console.error('[MicroAffiliate] orderValue is required for conversion tracking');
        return;
      }
      
      // Read maff_track cookie
      function getCookie(name) {
        var match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
        if (match) return match[2];
        return null;
      }

      var token = getCookie('${cookieName}') || (orderData && orderData.trackingToken);
      if (!token) {
        console.warn('[MicroAffiliate] No affiliate tracking cookie found.');
        return;
      }

      var payload = {
        trackingToken: token,
        orderId: orderData.orderId || ('ORD-' + Date.now()),
        orderValue: orderData.orderValue
      };

      fetch('${trackingEndpoint}', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'include'
      })
      .then(function(res) { return res.json(); })
      .then(function(data) { console.log('[MicroAffiliate] Conversion logged:', data); })
      .catch(function(err) { console.error('[MicroAffiliate] Tracking error:', err); });
    }
  };
})();
`;

  res.setHeader('Content-Type', 'application/javascript');
  return res.send(scriptSnippet);
}

// PATCH /api/conversions/:id/status (Admin only)
async function updateConversionStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['PENDING', 'APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ error: 'Status must be PENDING, APPROVED, or REJECTED' });
    }

    const updated = await prisma.conversion.update({
      where: { id },
      data: { status },
    });

    return res.json({ message: 'Conversion status updated', conversion: updated });
  } catch (err) {
    next(err);
  }
}

module.exports = { trackConversion, getEmbeddablePixel, updateConversionStatus };
