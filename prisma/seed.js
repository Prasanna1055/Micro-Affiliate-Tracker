const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial database content...');

  // Hash default password
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const affiliatePasswordHash = await bcrypt.hash('affiliate123', 10);

  // 1. Create Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@store.com' },
    update: {},
    create: {
      email: 'admin@store.com',
      passwordHash: adminPasswordHash,
      name: 'Store Admin',
      role: 'ADMIN',
    },
  });

  console.log(`Created admin user: ${admin.email}`);

  // 2. Create Sample Affiliate
  const affiliate = await prisma.user.upsert({
    where: { email: 'affiliate@example.com' },
    update: {},
    create: {
      email: 'affiliate@example.com',
      passwordHash: affiliatePasswordHash,
      name: 'Rahul Sharma',
      role: 'AFFILIATE',
      commissionRate: 12.50, // 12.5% default commission
      payoutEmail: 'rahul@upi.id',
    },
  });

  console.log(`Created affiliate user: ${affiliate.email}`);

  // 3. Create Sample Link
  const sampleLink = await prisma.link.upsert({
    where: { slug: 'diwali2026' },
    update: {},
    create: {
      slug: 'diwali2026',
      title: 'Diwali Festive Sale',
      destinationUrl: 'http://localhost:3000/products/festive-combo',
      commissionRate: 15.00,
      affiliateId: affiliate.id,
      status: 'ACTIVE',
    },
  });

  console.log(`Created sample tracking link: /r/${sampleLink.slug}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log('Database seeding complete!');
  })
  .catch(async (e) => {
    console.error('Seeding error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
