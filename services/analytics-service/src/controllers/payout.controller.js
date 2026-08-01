const prisma = require('../prisma/client');

// POST /api/payouts/create (Admin only)
async function createPayout(req, res, next) {
  try {
    const { affiliateId } = req.body;

    if (!affiliateId) {
      return res.status(400).json({ error: 'affiliateId is required' });
    }

    const affiliate = await prisma.user.findUnique({ where: { id: affiliateId } });
    if (!affiliate || affiliate.role !== 'AFFILIATE') {
      return res.status(404).json({ error: 'Affiliate not found' });
    }

    // Find all APPROVED conversions belonging to this affiliate that are NOT in a payout yet
    const unallocatedConversions = await prisma.conversion.findMany({
      where: {
        status: 'APPROVED',
        payoutId: null,
        click: {
          link: {
            affiliateId: affiliateId,
          },
        },
      },
    });

    if (unallocatedConversions.length === 0) {
      return res.status(400).json({ error: 'No unpaid approved conversions found for this affiliate.' });
    }

    const totalAmount = unallocatedConversions.reduce(
      (sum, c) => sum + Number(c.commissionAmount),
      0
    );

    // Create Payout
    const payout = await prisma.payout.create({
      data: {
        affiliateId,
        totalAmount,
        status: 'PENDING',
        conversions: {
          connect: unallocatedConversions.map((c) => ({ id: c.id })),
        },
      },
      include: {
        affiliate: {
          select: { id: true, name: true, email: true, payoutEmail: true },
        },
        _count: {
          select: { conversions: true },
        },
      },
    });

    return res.status(201).json({
      message: 'Payout created successfully',
      payout,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/payouts
async function getPayouts(req, res, next) {
  try {
    const isAffiliate = req.user.role === 'AFFILIATE';
    const whereClause = isAffiliate ? { affiliateId: req.user.id } : {};

    const payouts = await prisma.payout.findMany({
      where: whereClause,
      include: {
        affiliate: {
          select: { id: true, name: true, email: true, payoutEmail: true },
        },
        _count: {
          select: { conversions: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ payouts });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/payouts/:id (Admin only)
async function updatePayoutStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['PENDING', 'PROCESSING', 'PAID', 'FAILED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid payout status' });
    }

    const updateData = { status };
    if (status === 'PAID') {
      updateData.paidAt = new Date();
    }

    const updated = await prisma.payout.update({
      where: { id },
      data: updateData,
      include: {
        affiliate: {
          select: { name: true, email: true, payoutEmail: true },
        },
      },
    });

    return res.json({ message: `Payout marked as ${status}`, payout: updated });
  } catch (err) {
    next(err);
  }
}

module.exports = { createPayout, getPayouts, updatePayoutStatus };
