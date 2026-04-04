const dashboardService = require('./dashboard.service');
const ApiResponse = require('../../utils/ApiResponse');

class DashboardController {
  async getSummary(req, res, next) {
    try {
      const summary = await dashboardService.getSummary(req.user.id);
      ApiResponse.success(res, summary, 'Dashboard summary retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCategoryBreakdown(req, res, next) {
    try {
      const breakdown = await dashboardService.getCategoryBreakdown(req.user.id);
      ApiResponse.success(res, breakdown, 'Category breakdown retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async getMonthlyTrends(req, res, next) {
    try {
      const months = parseInt(req.query.months, 10) || 12;
      const trends = await dashboardService.getMonthlyTrends(req.user.id, months);
      ApiResponse.success(res, trends, 'Monthly trends retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async getRecentActivity(req, res, next) {
    try {
      const limit = parseInt(req.query.limit, 10) || 10;
      const activity = await dashboardService.getRecentActivity(req.user.id, limit);
      ApiResponse.success(res, activity, 'Recent activity retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DashboardController();
