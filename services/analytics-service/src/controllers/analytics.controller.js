const prisma = require('../prisma/client');

// GET /api/analytics/admin
async function getAdminAnalytics(req, res, next) {
  try {
    // 1. Total Clicks
    const totalClicks = await prisma.click.count();

    // 2. Total Conversions & Aggregates
    const totalConversionsCount = await prisma.conversion.count({
      where: { status: 'APPROVED' },
    });

    const conversionAggregates = await prisma.conversion.aggregate({
      where: { status: 'APPROVED' },
      _sum: {
        orderValue: true,
        commissionAmount: true,
      },
    });

    const totalRevenue = Number(conversionAggregates._sum.orderValue || 0);
    const totalCommissionOwed = Number(conversionAggregates._sum.commissionAmount || 0);

    // 3. Paid Out Commission
    const paidPayoutsAggregate = await prisma.payout.aggregate({
      where: { status: 'PAID' },
      _sum: { totalAmount: true },
    });
    const totalPaidCommission = Number(paidPayoutsAggregate._sum.totalAmount || 0);

    // 4. Overall Conversion Rate
    const conversionRate = totalClicks > 0 ? ((totalConversionsCount / totalClicks) * 100).toFixed(2) : '0.00';

    // 5. Top Affiliates
    const affiliates = await prisma.user.findMany({
      where: { role: 'AFFILIATE' },
      select: {
        id: true,
        name: true,
        email: true,
        commissionRate: true,
        links: {
          select: {
            clicks: {
              select: {
                id: true,
                conversion: {
                  select: { orderValue: true, commissionAmount: true, status: true },
                },
              },
            },
          },
        },
      },
    });

    const topAffiliates = affiliates.map((aff) => {
      let clicksCount = 0;
      let conversionsCount = 0;
      let revenueGenerated = 0;
      let commissionEarned = 0;

      aff.links.forEach((l) => {
        clicksCount += l.clicks.length;
        l.clicks.forEach((c) => {
          if (c.conversion && c.conversion.status === 'APPROVED') {
            conversionsCount++;
            revenueGenerated += Number(c.conversion.orderValue || 0);
            commissionEarned += Number(c.conversion.commissionAmount || 0);
          }
        });
      });

      return {
        id: aff.id,
        name: aff.name,
        email: aff.email,
        totalClicks: clicksCount,
        totalConversions: conversionsCount,
        conversionRate: clicksCount > 0 ? ((conversionsCount / clicksCount) * 100).toFixed(2) : '0.00',
        revenueGenerated,
        commissionEarned,
      };
    }).sort((a, b) => b.revenueGenerated - a.revenueGenerated).slice(0, 5);

    // 6. Recent Conversions
    const recentConversions = await prisma.conversion.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        click: {
          include: {
            link: {
              include: {
                affiliate: { select: { name: true, email: true } },
              },
            },
          },
        },
      },
    });

    return res.json({
      summary: {
        totalClicks,
        totalConversions: totalConversionsCount,
        conversionRate: `${conversionRate}%`,
        totalRevenue: totalRevenue.toFixed(2),
        totalCommissionOwed: totalCommissionOwed.toFixed(2),
        totalPaidCommission: totalPaidCommission.toFixed(2),
        pendingPayoutBalance: (totalCommissionOwed - totalPaidCommission).toFixed(2),
      },
      topAffiliates,
      recentConversions: recentConversions.map((c) => ({
        id: c.id,
        orderId: c.orderId,
        orderValue: c.orderValue,
        commissionAmount: c.commissionAmount,
        status: c.status,
        createdAt: c.createdAt,
        affiliateName: c.click.link.affiliate.name,
        linkSlug: c.click.link.slug,
      })),
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/analytics/affiliate
async function getAffiliateAnalytics(req, res, next) {
  try {
    const affiliateId = req.user.id;

    // Fetch all links created for this affiliate
    const links = await prisma.link.findMany({
      where: { affiliateId },
      include: {
        clicks: {
          include: {
            conversion: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    let totalClicks = 0;
    let totalConversions = 0;
    let totalRevenue = 0;
    let totalEarnings = 0;

    const linkStats = links.map((l) => {
      const clickCount = l.clicks.length;
      let conversionCount = 0;
      let linkRevenue = 0;
      let linkCommission = 0;

      l.clicks.forEach((c) => {
        if (c.conversion && c.conversion.status === 'APPROVED') {
          conversionCount++;
          linkRevenue += Number(c.conversion.orderValue || 0);
          linkCommission += Number(c.conversion.commissionAmount || 0);
        }
      });

      totalClicks += clickCount;
      totalConversions += conversionCount;
      totalRevenue += linkRevenue;
      totalEarnings += linkCommission;

      return {
        id: l.id,
        slug: l.slug,
        title: l.title,
        destinationUrl: l.destinationUrl,
        status: l.status,
        commissionRate: l.commissionRate || req.user.commissionRate || '10.00',
        clicks: clickCount,
        conversions: conversionCount,
        conversionRate: clickCount > 0 ? ((conversionCount / clickCount) * 100).toFixed(2) : '0.00',
        revenue: linkRevenue.toFixed(2),
        earnings: linkCommission.toFixed(2),
      };
    });

    // Calculate Payout balance
    const payouts = await prisma.payout.findMany({
      where: { affiliateId },
    });

    const paidAmount = payouts
      .filter((p) => p.status === 'PAID')
      .reduce((sum, p) => sum + Number(p.totalAmount), 0);

    const pendingPayoutAmount = payouts
      .filter((p) => p.status === 'PENDING' || p.status === 'PROCESSING')
      .reduce((sum, p) => sum + Number(p.totalAmount), 0);

    const conversionRate = totalClicks > 0 ? ((totalConversions / totalClicks) * 100).toFixed(2) : '0.00';

    return res.json({
      summary: {
        totalClicks,
        totalConversions,
        conversionRate: `${conversionRate}%`,
        totalRevenue: totalRevenue.toFixed(2),
        totalEarnings: totalEarnings.toFixed(2),
        paidAmount: paidAmount.toFixed(2),
        unpaidBalance: (totalEarnings - paidAmount).toFixed(2),
        pendingPayoutAmount: pendingPayoutAmount.toFixed(2),
      },
      linkStats,
      payouts: payouts.map((p) => ({
        id: p.id,
        totalAmount: p.totalAmount,
        status: p.status,
        paidAt: p.paidAt,
        createdAt: p.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAdminAnalytics, getAffiliateAnalytics };
