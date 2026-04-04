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
    // Only delete users that follow the test-prefixed email pattern
    const testUserEmails = { endsWith: '@test.com' };

    await prisma.$transaction([
      // Delete records associated with test users
      prisma.financialRecord.deleteMany({
        where: { user: { email: testUserEmails } },
      }),
      // Delete test users
      prisma.user.deleteMany({
        where: { email: testUserEmails },
      }),
    ]);
  } catch (error) {
    console.error('Error cleaning up test data:', error);
    // Note: We avoid TRUNCATE as it wipes everything. 
    // We stay with targeted deleteMany for safety.
  }
}

module.exports = {
  TEST_PASSWORD,
  createTestUser,
  generateToken,
  cleanupTestData,
};
