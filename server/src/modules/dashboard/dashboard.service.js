const prisma = require('../../config/database');

class DashboardService {
  async getSummary(createdBy) {
    const [incomeResult, expenseResult, recordCount] = await Promise.all([
      prisma.financialRecord.aggregate({
        where: { createdBy, type: 'INCOME', deletedAt: null },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.financialRecord.aggregate({
        where: { createdBy, type: 'EXPENSE', deletedAt: null },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.financialRecord.count({ where: { createdBy, deletedAt: null } }),
    ]);

    const totalIncome = Number(incomeResult._sum.amount || 0);
    const totalExpenses = Number(expenseResult._sum.amount || 0);

    return {
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
      totalRecords: recordCount,
      incomeCount: incomeResult._count,
      expenseCount: expenseResult._count,
    };
  }

  async getCategoryBreakdown(createdBy) {
    const breakdown = await prisma.financialRecord.groupBy({
      by: ['category', 'type'],
      where: { createdBy, deletedAt: null },
      _sum: { amount: true },
      _count: true,
      orderBy: { _sum: { amount: 'desc' } },
    });

    const categories = {};
    for (const item of breakdown) {
      if (!categories[item.category]) {
        categories[item.category] = {
          category: item.category,
          income: 0,
          expense: 0,
          net: 0,
          count: 0,
        };
      }
      const amount = Number(item._sum.amount || 0);
      if (item.type === 'INCOME') {
        categories[item.category].income = amount;
      } else {
        categories[item.category].expense = amount;
      }
      categories[item.category].net =
        categories[item.category].income - categories[item.category].expense;
      categories[item.category].count += item._count;
    }

    return Object.values(categories).sort((a, b) => b.count - a.count);
  }

  async getMonthlyTrends(createdBy, months = 12) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);

    const records = await prisma.financialRecord.findMany({
      where: {
        createdBy,
        deletedAt: null,
        date: { gte: startDate },
      },
      select: { amount: true, type: true, date: true },
      orderBy: { date: 'asc' },
    });

    const trends = {};
    for (const record of records) {
      const date = new Date(record.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      if (!trends[key]) {
        trends[key] = { month: key, income: 0, expense: 0, net: 0, count: 0 };
      }

      const amount = Number(record.amount);
      if (record.type === 'INCOME') {
        trends[key].income += amount;
      } else {
        trends[key].expense += amount;
      }
      trends[key].net = trends[key].income - trends[key].expense;
      trends[key].count += 1;
    }

    return Object.values(trends).sort((a, b) => a.month.localeCompare(b.month));
  }

  async getRecentActivity(createdBy, limit = 10) {
    const records = await prisma.financialRecord.findMany({
      where: { createdBy, deletedAt: null },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return records;
  }
}

module.exports = new DashboardService();
