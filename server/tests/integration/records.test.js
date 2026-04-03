const request = require('supertest');
const app = require('../../src/app');
const { createTestUser, generateToken, cleanupTestData } = require('../helpers/testUtils');

describe('Records Integration Tests', () => {
  let adminUser, adminToken, analystUser, analystToken, viewerUser, viewerToken;

  beforeAll(async () => {
    await cleanupTestData();
    adminUser = await createTestUser({ role: 'ADMIN', email: 'rec-admin@test.com' });
    analystUser = await createTestUser({ role: 'ANALYST', email: 'rec-analyst@test.com' });
    viewerUser = await createTestUser({ role: 'VIEWER', email: 'rec-viewer@test.com' });
    adminToken = generateToken(adminUser);
    analystToken = generateToken(analystUser);
    viewerToken = generateToken(viewerUser);
  });

  afterAll(async () => {
    await cleanupTestData();
  });

  let createdRecordId;

  describe('POST /api/v1/records', () => {
    it('should allow admin to create a record', async () => {
      const res = await request(app)
        .post('/api/v1/records')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          amount: 5000,
          type: 'INCOME',
          category: 'salary',
          date: '2025-03-15',
          description: 'March salary',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.amount).toBeDefined();
      createdRecordId = res.body.data.id;
    });

    it('should reject analyst from creating records', async () => {
      const res = await request(app)
        .post('/api/v1/records')
        .set('Authorization', `Bearer ${analystToken}`)
        .send({
          amount: 1000,
          type: 'EXPENSE',
          category: 'food',
          date: '2025-03-15',
        });

      expect(res.status).toBe(403);
    });

    it('should reject viewer from creating records', async () => {
      const res = await request(app)
        .post('/api/v1/records')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          amount: 1000,
          type: 'EXPENSE',
          category: 'food',
          date: '2025-03-15',
        });

      expect(res.status).toBe(403);
    });

    it('should validate required fields', async () => {
      const res = await request(app)
        .post('/api/v1/records')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.errors.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/v1/records', () => {
    it('should allow admin to list records', async () => {
      const res = await request(app)
        .get('/api/v1/records')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.meta).toBeDefined();
    });

    it('should allow analyst to list records', async () => {
      const res = await request(app)
        .get('/api/v1/records')
        .set('Authorization', `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
    });

    it('should reject viewer from listing records', async () => {
      const res = await request(app)
        .get('/api/v1/records')
        .set('Authorization', `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });

    it('should support filtering by type', async () => {
      const res = await request(app)
        .get('/api/v1/records?type=INCOME')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      res.body.data.forEach((record) => {
        expect(record.type).toBe('INCOME');
      });
    });
  });

  describe('PATCH /api/v1/records/:id', () => {
    it('should allow admin to update a record', async () => {
      const res = await request(app)
        .patch(`/api/v1/records/${createdRecordId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 6000 });

      expect(res.status).toBe(200);
    });

    it('should reject analyst from updating records', async () => {
      const res = await request(app)
        .patch(`/api/v1/records/${createdRecordId}`)
        .set('Authorization', `Bearer ${analystToken}`)
        .send({ amount: 7000 });

      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /api/v1/records/:id', () => {
    it('should allow admin to soft-delete a record', async () => {
      const res = await request(app)
        .delete(`/api/v1/records/${createdRecordId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
    });

    it('should return 404 for deleted record', async () => {
      const res = await request(app)
        .get(`/api/v1/records/${createdRecordId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });
});
