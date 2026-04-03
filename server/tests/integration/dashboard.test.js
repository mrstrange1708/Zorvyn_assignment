const request = require('supertest');
const app = require('../../src/app');
const { createTestUser, generateToken, cleanupTestData } = require('../helpers/testUtils');

describe('Dashboard Integration Tests', () => {
  let adminUser, adminToken, viewerToken;

  beforeAll(async () => {
    await cleanupTestData();
    adminUser = await createTestUser({ role: 'ADMIN', email: 'dash-admin@test.com' });
    const viewerUser = await createTestUser({ role: 'VIEWER', email: 'dash-viewer@test.com' });
    adminToken = generateToken(adminUser);
    viewerToken = generateToken(viewerUser);

    // Create test records
    for (let i = 0; i < 5; i++) {
      await request(app)
        .post('/api/v1/records')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          amount: 1000 * (i + 1),
          type: i % 2 === 0 ? 'INCOME' : 'EXPENSE',
          category: i % 2 === 0 ? 'salary' : 'food',
          date: `2025-0${i + 1}-15`,
          description: `Test record ${i + 1}`,
        });
    }
  });

  afterAll(async () => {
    await cleanupTestData();
  });

  describe('GET /api/v1/dashboard/summary', () => {
    it('should return financial summary', async () => {
      const res = await request(app)
        .get('/api/v1/dashboard/summary')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('totalIncome');
      expect(res.body.data).toHaveProperty('totalExpenses');
      expect(res.body.data).toHaveProperty('netBalance');
      expect(res.body.data).toHaveProperty('totalRecords');
    });

    it('should allow viewer to access summary', async () => {
      const res = await request(app)
        .get('/api/v1/dashboard/summary')
        .set('Authorization', `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
    });

    it('should reject unauthenticated requests', async () => {
      const res = await request(app).get('/api/v1/dashboard/summary');
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/v1/dashboard/category-breakdown', () => {
    it('should return category breakdown', async () => {
      const res = await request(app)
        .get('/api/v1/dashboard/category-breakdown')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeInstanceOf(Array);
      if (res.body.data.length > 0) {
        expect(res.body.data[0]).toHaveProperty('category');
        expect(res.body.data[0]).toHaveProperty('income');
        expect(res.body.data[0]).toHaveProperty('expense');
      }
    });
  });

  describe('GET /api/v1/dashboard/monthly-trends', () => {
    it('should return monthly trends', async () => {
      const res = await request(app)
        .get('/api/v1/dashboard/monthly-trends')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeInstanceOf(Array);
    });

    it('should accept months parameter', async () => {
      const res = await request(app)
        .get('/api/v1/dashboard/monthly-trends?months=6')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
    });
  });

  describe('GET /api/v1/dashboard/recent-activity', () => {
    it('should return recent activity', async () => {
      const res = await request(app)
        .get('/api/v1/dashboard/recent-activity')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data.length).toBeLessThanOrEqual(10);
    });

    it('should accept limit parameter', async () => {
      const res = await request(app)
        .get('/api/v1/dashboard/recent-activity?limit=3')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeLessThanOrEqual(3);
    });
  });
});
