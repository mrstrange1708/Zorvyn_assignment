# Finance Dashboard API

A production-grade finance data processing and access control backend built with Node.js, Express, Prisma ORM, and Neon PostgreSQL.

## Features

- **JWT Authentication** — Register, login, token refresh, profile management
- **Role-Based Access Control** — Viewer, Analyst, Admin with granular permissions
- **Financial Records CRUD** — Create, read, update, soft-delete with filtering
- **Dashboard Analytics** — Summary, category breakdown, monthly trends, recent activity
- **Input Validation** — Zod schema validation on all endpoints
- **Rate Limiting** — Global and auth-specific rate limiting
- **Soft Delete** — Records and users are soft-deleted (recoverable)
- **Pagination** — Configurable pagination with metadata
- **Error Handling** — Consistent error responses with proper HTTP status codes
- **Testing** — Unit, integration, and E2E test suites
- **Docker** — Multi-stage Dockerfile + docker-compose
- **CI/CD** — Separate GitHub Actions pipelines for CI and CD

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20+ |
| Framework | Express.js 4 |
| Database | PostgreSQL (Neon) |
| ORM | Prisma |
| Auth | JWT + bcrypt |
| Validation | Zod |
| Testing | Jest + Supertest |
| Container | Docker |
| CI/CD | GitHub Actions |
| Deployment | Vercel |

## Project Structure

```
Zorvyn_assignment/
├── server/                      # Backend API
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema
│   │   └── seed.js              # Seed data script
│   ├── src/
│   │   ├── config/              # Environment & database config
│   │   ├── middleware/           # Auth, RBAC, validation, rate limiting, errors
│   │   ├── modules/
│   │   │   ├── auth/            # Authentication (register, login, refresh, profile)
│   │   │   ├── users/           # User management (admin only)
│   │   │   ├── records/         # Financial records CRUD
│   │   │   └── dashboard/       # Analytics & summaries
│   │   ├── utils/               # ApiError, ApiResponse, pagination, constants
│   │   ├── app.js               # Express app setup
│   │   └── server.js            # Entry point
│   ├── tests/
│   │   ├── unit/                # Unit tests
│   │   ├── integration/         # API integration tests
│   │   └── e2e/                 # Full workflow tests
│   ├── Dockerfile
│   ├── vercel.json
│   └── package.json
├── client/                      # Frontend (to be implemented)
├── docker-compose.yml
├── .github/workflows/
│   ├── ci.yml                   # Continuous Integration
│   └── cd.yml                   # Continuous Deployment
└── README.md
```

## Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/mrstrange1708/Zorvyn_assignment.git
cd Zorvyn_assignment/server
npm install
```

### 2. Configure Environment

Create a `.env` file in the `server` directory:

```env
PORT=3000
DATABASE_URL="your-neon-postgres-url"
JWT_ACCESS_SECRET="your-access-secret"
JWT_REFRESH_SECRET="your-refresh-secret"
```

### 3. Initialize Database

```bash
npx prisma generate
npx prisma db push
npm run db:seed        # Seed with sample data
```

### 4. Start the server

```bash
npm run dev            # Development with hot-reload
# or
npm start              # Production
```

Server runs at `http://localhost:3000`

## API Endpoints

### Auth (`/api/v1/auth`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|:---:|
| POST | `/register` | Register new user | No |
| POST | `/login` | Login (returns JWT) | No |
| POST | `/refresh` | Refresh access token | No |
| GET | `/me` | Get current user profile | Yes |

### Users (`/api/v1/users`) — Admin Only
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List users (paginated, searchable) |
| GET | `/:id` | Get user by ID |
| PATCH | `/:id` | Update user (role, status, name) |
| DELETE | `/:id` | Soft delete user |

### Records (`/api/v1/records`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | Analyst, Admin | List records (paginated, filtered) |
| GET | `/:id` | Analyst, Admin | Get single record |
| POST | `/` | Admin | Create record |
| PATCH | `/:id` | Admin | Update record |
| DELETE | `/:id` | Admin | Soft delete record |

**Query Parameters:** `?type=INCOME&category=salary&startDate=2025-01-01&endDate=2025-12-31&search=bonus&page=1&limit=20&sortBy=date&order=desc`

### Dashboard (`/api/v1/dashboard`) — All Authenticated Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/summary` | Total income, expenses, net balance |
| GET | `/category-breakdown` | Category-wise totals |
| GET | `/monthly-trends` | Monthly income/expense trends |
| GET | `/recent-activity` | Last N transactions |

**Isolation:** All dashboard analytics are automatically filtered to show **only** the authenticated user's data (Self-Service Dashboard).

## Roles & Permissions

| Action | VIEWER | ANALYST | ADMIN |
|---|:---:|:---:|:---:|
| View dashboard | ✅ | ✅ | ✅ |
| View records | ❌ | ✅ | ✅ |
| Create/Update/Delete records | ❌ | ❌ | ✅ |
| Manage users | ❌ | ❌ | ✅ |

## Test Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@finance.com | password123 |
| Analyst | analyst@finance.com | password123 |
| Viewer | viewer@finance.com | password123 |

## Running Tests

```bash
npm test              # All tests
npm run test:unit     # Unit tests only
npm run test:int      # Integration tests
npm run test:e2e      # E2E workflow tests
npm run test:coverage # Tests with coverage report
```

## Docker

```bash
# Build and run
docker-compose up --build

# Or build standalone
cd server
docker build -t finance-api .
docker run -p 3000:3000 --env-file .env finance-api
```

## CI/CD

- **CI** (`ci.yml`): Runs on push/PR → Lint → Unit Tests → Integration Tests → E2E Tests → Docker Build
- **CD** (`cd.yml`): Runs on push to `main` → Migrates DB → Deploys to Vercel

### Required GitHub Secrets
- `DATABASE_URL` — Neon PostgreSQL connection string
- `VERCEL_TOKEN` — Vercel deployment token
- `VERCEL_ORG_ID` — Vercel organization ID
- `VERCEL_PROJECT_ID` — Vercel project ID

## Assumptions & Design Decisions

1. **New users register as VIEWER** — Only admins can promote users to ANALYST or ADMIN
2. **Soft deletes** — Records and users are never physically deleted; `deletedAt` is set
3. **Categories are lowercase** — Normalized on creation for consistent filtering
4. **Data Isolation** — Dashboard analytics are filtered per user for privacy and test stability
5. **Rate limiting disabled in test** — To avoid test flakiness
6. **Stateless JWT** — No token blacklisting; tokens expire naturally
7. **Refresh token in httpOnly cookie** — For security; also accepts body for API clients
8. **Protected Seed Data** — Test cleanup logic only deletes `@test.com` users, preserving the seeded demo data.

## License

MIT
