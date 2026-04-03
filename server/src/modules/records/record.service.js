const prisma = require('../../config/database');
const ApiError = require('../../utils/ApiError');
const { parsePagination, buildMeta } = require('../../utils/pagination');

class RecordService {
  async createRecord(data, userId) {
    const record = await prisma.financialRecord.create({
      data: {
        amount: data.amount,
        type: data.type,
        category: data.category.toLowerCase(),
        date: new Date(data.date),
        description: data.description || null,
        createdBy: userId,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return record;
  }

  async listRecords(query) {
    const { page, limit, skip } = parsePagination(query);
    const where = { deletedAt: null };

    if (query.type) where.type = query.type;
    if (query.category) where.category = query.category.toLowerCase();

    if (query.startDate || query.endDate) {
      where.date = {};
      if (query.startDate) where.date.gte = new Date(query.startDate);
      if (query.endDate) where.date.lte = new Date(query.endDate);
    }

    if (query.search) {
      where.OR = [
        { description: { contains: query.search, mode: 'insensitive' } },
        { category: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const orderBy = {};
    const sortField = query.sortBy || 'date';
    const sortOrder = query.order || 'desc';
    orderBy[sortField] = sortOrder;

    const [records, total] = await Promise.all([
      prisma.financialRecord.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
        skip,
        take: limit,
        orderBy,
      }),
      prisma.financialRecord.count({ where }),
    ]);

    return { records, meta: buildMeta(page, limit, total) };
  }

  async getRecordById(id) {
    const record = await prisma.financialRecord.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!record || record.deletedAt) {
      throw ApiError.notFound('Financial record not found');
    }

    return record;
  }

  async updateRecord(id, data) {
    const record = await prisma.financialRecord.findUnique({ where: { id } });

    if (!record || record.deletedAt) {
      throw ApiError.notFound('Financial record not found');
    }

    const updateData = { ...data };
    if (updateData.category) updateData.category = updateData.category.toLowerCase();
    if (updateData.date) updateData.date = new Date(updateData.date);

    const updated = await prisma.financialRecord.update({
      where: { id },
      data: updateData,
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return updated;
  }

  async deleteRecord(id) {
    const record = await prisma.financialRecord.findUnique({ where: { id } });

    if (!record || record.deletedAt) {
      throw ApiError.notFound('Financial record not found');
    }

    await prisma.financialRecord.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}

module.exports = new RecordService();
