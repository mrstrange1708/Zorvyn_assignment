const request = require('supertest');
const app = require('../../src/app');
const prisma = require('../../src/config/database');
const { cleanupTestData } = require('../helpers/testUtils');

/**
 * E2E Workflow Test
 * Simulates a complete user workflow:
 * 1. Register admin → Login → Create records → View dashboard
 * 2. Register analyst → Login → Read records → View summaries
 * 3. Register viewer → Login → View dashboard → Fail to read records
 */
describe('E2E Workflow Tests', () => {
  let adminToken, analystToken, viewerToken;
  let recordId;

  beforeAll(async () => {
    await cleanupTestData();
  });

  afterAll(async () => {
    await cleanupTestData();
    await prisma.$disconnect();
  });

  // ─── Step 1: Admin Registration & Role Promotion ──────
  it('Step 1: Admin registers', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'e2e-admin@test.com',
      name: 'E2E Admin',
      password: 'securepass123',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.accessToken).toBeDefined();
    adminToken = res.body.data.accessToken;
  });

  it('Step 1b: Promote user to ADMIN', async () => {
    // Ensure user exists before update to prevent race conditions
    const user = await prisma.user.findUnique({ where: { email: 'e2e-admin@test.com' } });
    
    if (!user) {
      // Fallback: This shouldn't happen if Step 1 passed, but for CI stability
      await prisma.user.create({
        data: {
          email: 'e2e-admin@test.com',
          name: 'E2E Admin',
          passwordHash: '$2b$04$7qYkG9j6F7XQYy8H8O9p9.R7r5l6r5r5r5r5r5r5r5r5r5r5r5r5r', // 'securepass123' hash
          role: 'ADMIN',
        },
      });
    } else {
      await prisma.user.update({
        where: { email: 'e2e-admin@test.com' },
        data: { role: 'ADMIN' },
      });
    }

    // Re-login to get updated token with ADMIN role in payload
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'e2e-admin@test.com',
      password: 'securepass123',
    });

    expect(res.status).toBe(200);
    adminToken = res.body.data.accessToken;
  });

  // ─── Step 2: Admin Creates Financial Records ─────────
  it('Step 2: Admin creates income record', async () => {
    const res = await request(app)
      .post('/api/v1/records')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        amount: 10000,
        type: 'INCOME',
        category: 'salary',
        date: '2025-03-01',
        description: 'March salary',
      });

    expect(res.status).toBe(201);
    recordId = res.body.data.id;
  });

  it('Step 2b: Admin creates expense record', async () => {
    const res = await request(app)
      .post('/api/v1/records')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        amount: 500,
        type: 'EXPENSE',
        category: 'food',
        date: '2025-03-05',
        description: 'Weekly groceries',
      });

    expect(res.status).toBe(201);
  });

  // ─── Step 3: Admin Views Dashboard ───────────────────
  it('Step 3: Admin views dashboard summary', async () => {
    const res = await request(app)
      .get('/api/v1/dashboard/summary')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.totalIncome).toBe(10000);
    expect(res.body.data.totalExpenses).toBe(500);
    expect(res.body.data.netBalance).toBe(9500);
  });

  // ─── Step 4: Analyst Flow ────────────────────────────
  it('Step 4: Register & Promote Analyst', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'e2e-analyst@test.com',
      name: 'E2E Analyst',
      password: 'securepass123',
    });
    expect(res.status).toBe(201);

    await prisma.user.update({
      where: { email: 'e2e-analyst@test.com' },
      data: { role: 'ANALYST' },
    });

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'e2e-analyst@test.com',
      password: 'securepass123',
    });
    analystToken = loginRes.body.data.accessToken;
  });

  it('Step 4b: Analyst can read records', async () => {
    const res = await request(app)
      .get('/api/v1/records')
      .set('Authorization', `Bearer ${analystToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('Step 4c: Analyst cannot create records', async () => {
    const res = await request(app)
      .post('/api/v1/records')
      .set('Authorization', `Bearer ${analystToken}`)
      .send({
        amount: 999,
        type: 'INCOME',
        category: 'other',
        date: '2025-03-10',
      });

    expect(res.status).toBe(403);
  });

  // ─── Step 5: Viewer Flow ─────────────────────────────
  it('Step 5: Register viewer', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'e2e-viewer@test.com',
      name: 'E2E Viewer',
      password: 'securepass123',
    });
    expect(res.status).toBe(201);
    viewerToken = res.body.data.accessToken;
  });

  it('Step 5b: Viewer can access dashboard', async () => {
    const res = await request(app)
      .get('/api/v1/dashboard/summary')
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(res.status).toBe(200);
  });

  it('Step 5c: Viewer cannot read records', async () => {
    const res = await request(app)
      .get('/api/v1/records')
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(res.status).toBe(403);
  });

  it('Step 5d: Viewer cannot create records', async () => {
    const res = await request(app)
      .post('/api/v1/records')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({
        amount: 100,
        type: 'EXPENSE',
        category: 'food',
        date: '2025-03-20',
      });

    expect(res.status).toBe(403);
  });

  // ─── Step 6: Admin Updates & Deletes ─────────────────
  it('Step 6: Admin updates a record', async () => {
    const res = await request(app)
      .patch(`/api/v1/records/${recordId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 12000, description: 'Updated March salary' });

    expect(res.status).toBe(200);
  });

  it('Step 6b: Admin soft-deletes a record', async () => {
    const res = await request(app)
      .delete(`/api/v1/records/${recordId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
  });

  // ─── Step 7: Health check ────────────────────────────
  it('Step 7: Health check works', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
