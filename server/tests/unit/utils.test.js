const ApiError = require('../../src/utils/ApiError');

describe('ApiError Unit Tests', () => {
  it('should create a bad request error', () => {
    const err = ApiError.badRequest('Invalid input', [{ field: 'email', message: 'required' }]);
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe('Invalid input');
    expect(err.errors).toHaveLength(1);
    expect(err.isOperational).toBe(true);
  });

  it('should create an unauthorized error', () => {
    const err = ApiError.unauthorized();
    expect(err.statusCode).toBe(401);
    expect(err.message).toBe('Unauthorized');
  });

  it('should create a forbidden error', () => {
    const err = ApiError.forbidden('No access');
    expect(err.statusCode).toBe(403);
    expect(err.message).toBe('No access');
  });

  it('should create a not found error', () => {
    const err = ApiError.notFound();
    expect(err.statusCode).toBe(404);
  });

  it('should create a conflict error', () => {
    const err = ApiError.conflict('Already exists');
    expect(err.statusCode).toBe(409);
  });

  it('should create an internal error', () => {
    const err = ApiError.internal();
    expect(err.statusCode).toBe(500);
  });

  it('should be an instance of Error', () => {
    const err = ApiError.badRequest('test');
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(ApiError);
  });
});

describe('Pagination Unit Tests', () => {
  const { parsePagination, buildMeta } = require('../../src/utils/pagination');

  it('should return defaults for empty query', () => {
    const result = parsePagination({});
    expect(result.page).toBe(1);
    expect(result.limit).toBe(20);
    expect(result.skip).toBe(0);
  });

  it('should parse valid page and limit', () => {
    const result = parsePagination({ page: '3', limit: '10' });
    expect(result.page).toBe(3);
    expect(result.limit).toBe(10);
    expect(result.skip).toBe(20);
  });

  it('should cap limit at MAX_LIMIT', () => {
    const result = parsePagination({ page: '1', limit: '999' });
    expect(result.limit).toBe(100);
  });

  it('should build correct meta', () => {
    const meta = buildMeta(2, 10, 55);
    expect(meta.page).toBe(2);
    expect(meta.totalPages).toBe(6);
    expect(meta.hasNext).toBe(true);
    expect(meta.hasPrev).toBe(true);
  });

  it('should indicate no previous page on page 1', () => {
    const meta = buildMeta(1, 10, 5);
    expect(meta.hasPrev).toBe(false);
    expect(meta.hasNext).toBe(false);
  });
});
