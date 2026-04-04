const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const { globalLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const ApiError = require('./utils/ApiError');

// Import routes
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/user.routes');
const recordRoutes = require('./modules/records/record.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');

const app = express();

// ─── Security ────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN === '*' ? '*' : env.CORS_ORIGIN.split(','),
    credentials: true,
  }),
);

// ─── Body Parsing ────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ─── Logging ─────────────────────────────────────────────
if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined'));
}

// ─── Rate Limiting ───────────────────────────────────────
if (env.NODE_ENV !== 'test') {
  app.use(globalLimiter);
}

// ─── Health Check ────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Finance Dashboard API is running',
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ─── API Documentation (Landing) ─────────────────────────
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Finance Dashboard API',
    version: '1.0.0',
    documentation: {
      health: 'GET /health',
      auth: {
        register: 'POST /api/v1/auth/register',
        login: 'POST /api/v1/auth/login',
        refresh: 'POST /api/v1/auth/refresh',
        profile: 'GET /api/v1/auth/me',
      },
      users: {
        list: 'GET /api/v1/users',
        get: 'GET /api/v1/users/:id',
        update: 'PATCH /api/v1/users/:id',
        delete: 'DELETE /api/v1/users/:id',
      },
      records: {
        list: 'GET /api/v1/records',
        get: 'GET /api/v1/records/:id',
        create: 'POST /api/v1/records',
        update: 'PATCH /api/v1/records/:id',
        delete: 'DELETE /api/v1/records/:id',
      },
      dashboard: {
        summary: 'GET /api/v1/dashboard/summary',
        categoryBreakdown: 'GET /api/v1/dashboard/category-breakdown',
        monthlyTrends: 'GET /api/v1/dashboard/monthly-trends',
        recentActivity: 'GET /api/v1/dashboard/recent-activity',
      },
    },
  });
});

// ─── API Routes ──────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/records', recordRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);

// ─── 404 Handler ─────────────────────────────────────────
app.use((req, res, next) => {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
});

// ─── Global Error Handler ────────────────────────────────
app.use(errorHandler);

module.exports = app;
