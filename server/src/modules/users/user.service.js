const prisma = require('../../config/database');
const ApiError = require('../../utils/ApiError');
const { parsePagination, buildMeta } = require('../../utils/pagination');

class UserService {
  async listUsers(query) {
    const { page, limit, skip } = parsePagination(query);
    const where = { deletedAt: null };

    if (query.role) where.role = query.role;
    if (query.status) where.status = query.status;
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return { users, meta: buildMeta(page, limit, total) };
  }

  async getUserById(id) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        deletedAt: true,
      },
    });

    if (!user || user.deletedAt) {
      throw ApiError.notFound('User not found');
    }

    const userData = { ...user };
    delete userData.deletedAt;
    return userData;
  }

  async updateUser(id, data) {
    const user = await prisma.user.findUnique({ where: { id } });

    if (!user || user.deletedAt) {
      throw ApiError.notFound('User not found');
    }

    const updated = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updated;
  }

  async deleteUser(id, requesterId) {
    if (id === requesterId) {
      throw ApiError.badRequest('You cannot delete your own account');
    }

    const user = await prisma.user.findUnique({ where: { id } });

    if (!user || user.deletedAt) {
      throw ApiError.notFound('User not found');
    }

    await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'INACTIVE' },
    });
  }
}

module.exports = new UserService();
