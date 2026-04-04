const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  // ─── Clean existing data ───────────────────────────────
  await prisma.financialRecord.deleteMany();
  await prisma.user.deleteMany();
  console.log('🧹 Cleaned existing data');

  // ─── Create Users ──────────────────────────────────────
  const hashedPassword = await bcrypt.hash('password123', 12);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@finance.com',
      name: 'Admin User',
      passwordHash: hashedPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  const analyst = await prisma.user.create({
    data: {
      email: 'analyst@finance.com',
      name: 'Analyst User',
      passwordHash: hashedPassword,
      role: 'ANALYST',
      status: 'ACTIVE',
    },
  });

  const viewer = await prisma.user.create({
    data: {
      email: 'viewer@finance.com',
      name: 'Viewer User',
      passwordHash: hashedPassword,
      role: 'VIEWER',
      status: 'ACTIVE',
    },
  });

  console.log('✅ Users created (3 users: admin, analyst, viewer)');

  // ─── Generate Financial Records ────────────────────────
  const incomeCategories = ['salary', 'freelance', 'investment', 'rental', 'other'];
  const expenseCategories = [
    'food', 'transport', 'utilities', 'entertainment',
    'healthcare', 'education', 'shopping', 'travel',
    'insurance', 'taxes',
  ];

  const records = [];
  const now = new Date();

  for (let i = 0; i < 60; i++) {
    const isIncome = Math.random() > 0.45;
    const type = isIncome ? 'INCOME' : 'EXPENSE';
    const cats = isIncome ? incomeCategories : expenseCategories;
    const category = cats[Math.floor(Math.random() * cats.length)];

    // Spread records across the last 12 months
    const date = new Date(now);
    date.setDate(date.getDate() - Math.floor(Math.random() * 365));

    const amount = isIncome
      ? parseFloat((Math.random() * 15000 + 2000).toFixed(2))
      : parseFloat((Math.random() * 3000 + 50).toFixed(2));

    const descriptions = {
      salary: 'Monthly salary payment',
      freelance: 'Freelance project payment',
      investment: 'Investment returns',
      rental: 'Rental property income',
      food: 'Groceries and dining',
      transport: 'Transportation and fuel',
      utilities: 'Electricity, water, internet bills',
      entertainment: 'Movies, streaming subscriptions',
      healthcare: 'Medical expenses and insurance',
      education: 'Course fees and books',
      shopping: 'Online and retail purchases',
      travel: 'Travel and accommodation',
      insurance: 'Insurance premium payment',
      taxes: 'Tax payment',
      other: 'Miscellaneous transaction',
    };

    records.push({
      amount,
      type,
      category,
      date,
      description: `${descriptions[category]} - Entry #${i + 1}`,
      createdBy: admin.id,
    });
  }

  await prisma.financialRecord.createMany({ data: records });
  console.log(`✅ ${records.length} financial records created`);

  // ─── Summary ───────────────────────────────────────────
  const incomeTotal = records
    .filter((r) => r.type === 'INCOME')
    .reduce((sum, r) => sum + r.amount, 0);
  const expenseTotal = records
    .filter((r) => r.type === 'EXPENSE')
    .reduce((sum, r) => sum + r.amount, 0);

  console.log('\n📊 Seed Summary:');
  console.log(`   Users:    3 (admin, analyst, viewer)`);
  console.log(`   Records:  ${records.length}`);
  console.log(`   Income:   $${incomeTotal.toFixed(2)}`);
  console.log(`   Expenses: $${expenseTotal.toFixed(2)}`);
  console.log(`   Net:      $${(incomeTotal - expenseTotal).toFixed(2)}`);

  console.log('\n📋 Test Credentials:');
  console.log('   Admin:   admin@finance.com   / password123');
  console.log('   Analyst: analyst@finance.com / password123');
  console.log('   Viewer:  viewer@finance.com  / password123');
  console.log('\n✨ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
