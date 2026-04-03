const { Router } = require('express');
const dashboardController = require('./dashboard.controller');
const authenticate = require('../../middleware/authenticate');

const router = Router();

// All authenticated users can access dashboard
router.use(authenticate);

router.get('/summary', dashboardController.getSummary);
router.get('/category-breakdown', dashboardController.getCategoryBreakdown);
router.get('/monthly-trends', dashboardController.getMonthlyTrends);
router.get('/recent-activity', dashboardController.getRecentActivity);

module.exports = router;
