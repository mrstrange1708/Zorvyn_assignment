const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const prisma = require('../../src/config/database');
const env = require('../../src/config/env');

const TEST_PASSWORD = 'Test@1234';

async function createTestUser(overrides = {}) {
  const passwordHash = await bcrypt.hash(TEST_PASSWORD, 4);

  const userData = {
    email: `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}@test.com`,
    name: 'Test User',
    passwordHash,
    role: 'VIEWER',
    status: 'ACTIVE',
    ...overrides,
  };

  return prisma.user.create({ data: userData });
}

function generateToken(user, type = 'access') {
  const payload = { userId: user.id, email: user.email, role: user.role };
  const secret = type === 'access' ? env.JWT_ACCESS_SECRET : env.JWT_REFRESH_SECRET;
  const expiresIn = type === 'access' ? '15m' : '7d';
  return jwt.sign(payload, secret, { expiresIn });
}

async function cleanupTestData() {
  try {
    await prisma.$transaction([
      prisma.financialRecord.deleteMany({}),
      prisma.user.deleteMany({}),
    ]);
  } catch (error) {
    console.error('Error cleaning up test data:', error);
    // Fallback: try raw query if transaction fails due to specific constraint quirks
    await prisma.$executeRawUnsafe('TRUNCATE TABLE "financial_records", "users" CASCADE;');
  }
}

module.exports = {
  TEST_PASSWORD,
  createTestUser,
  generateToken,
  cleanupTestData,
};
