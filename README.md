<img width="1908" height="1071" alt="ERP" src="https://github.com/user-attachments/assets/aeb9d805-3a1b-4d87-8708-748259bebc09" />

# ERP System (MVP)

A full-stack modular ERP prototype for small companies, built with:

- **Backend**: Node.js, Express, TypeScript, MySQL
- **Frontend**: React, TypeScript, Vite
- **Auth**: JWT-based access + refresh token handling
- **Modules**: finance, inventory, sales, HRM, procurement, manufacturing, projects, SCM, assets, DMS, workflow, BI, and admin

For module-level details see `backend/README.md` and `frontend/README.md`.

## Project Overview

This repository holds two main applications:

- `backend/`: REST API, authentication, database access, business modules, middleware
- `frontend/`: React SPA, role-based routing, protected shell, and admin interface

The system is designed as an MVP with a modular backend structure and a lightweight frontend shell.

## Architecture

### Backend

- `backend/src/server.ts`: app bootstrap, middleware, health route, route registration
- `backend/src/routes.ts`: module route registration under `/api/v1/*`
- `backend/src/modules/*`: one module per ERP domain
- `backend/src/db/*`: MySQL connection, schema, seed script
- `backend/src/middleware/*`: auth guard, audit logging, error handling

### Frontend

- `frontend/src/router.tsx`: page routing, protected routes, role-based access
- `frontend/src/components/AppShell.tsx`: common sidebar/topbar layout
- `frontend/src/auth/*`: auth provider, login/register, current user state
- `frontend/src/lib/api.ts`: fetch wrapper, token refresh, API base URL
- `frontend/src/pages/*`: page views for each ERP module and settings

## Setup

### Prerequisites

- Node.js 18+
- npm 10+
- MySQL 8+
- Recommended: use a separate database for development

### Backend Setup

1. Install dependencies:

```bash
cd backend
npm install
```

2. Configure environment variables in `backend/.env`.

Example variables:

```env
PORT=4000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=erp
JWT_ACCESS_SECRET=<your-strong-secret>
JWT_REFRESH_SECRET=<your-strong-secret>
```

3. Create the database in MySQL:

```sql
CREATE DATABASE erp;
```

4. Run the SQL schema:

```bash
mysql -u root -p erp < backend/src/db/schema.sql
```

5. Seed example data:

```bash
cd backend
npm run seed-demo
```

The seed script prints the demo admin login credentials.

### Frontend Setup

1. Install dependencies:

```bash
cd frontend
npm install
```

2. Start the frontend dev server:

```bash
npm run dev
```

3. Open the app at the local Vite URL shown in the terminal.

By default, the frontend points to `http://localhost:4000` for API calls.

## Running the Applications

### Backend

- Development: `npm run dev`
- Build: `npm run build`
- Start production: `npm start`
- Seed demo: `npm run seed-demo`

### Frontend

- Development: `npm run dev`
- Production build: `npm run build`
- Preview build: `npm run preview`

## Environment Variables

### Backend

- `PORT`: HTTP port for the API server
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`: MySQL connection
- `JWT_ACCESS_SECRET`: signing key for access tokens
- `JWT_REFRESH_SECRET`: signing key for refresh tokens
- `JWT_ACCESS_TTL_SECONDS` (optional): access token TTL
- `JWT_REFRESH_TTL_SECONDS` (optional): refresh token TTL

### Frontend

- `VITE_API_BASE_URL`: API server base URL (defaults to `http://localhost:4000`)

## Authentication Flow

- Users register or log in through the frontend.
- Backend returns `{ user, tokens }` with `accessToken` and `refreshToken`.
- Frontend stores tokens in `localStorage`.
- Auth guard fetches `/api/v1/auth/me` to refresh the current user.
- When `401` occurs, `frontend/src/lib/api.ts` attempts token refresh on `/api/v1/auth/refresh`.

## API Overview

### Auth

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `GET /api/v1/auth/me`
- `GET /api/v1/auth/users` (ADMIN only)
- `POST /api/v1/auth/users` (ADMIN only)

### Company

- `GET /api/v1/company/settings`
- `PUT /api/v1/company/settings`

### Finance

- `GET /api/v1/finance/chart-of-accounts`
- `POST /api/v1/finance/chart-of-accounts`
- `GET /api/v1/finance/journal-entries`
- `POST /api/v1/finance/journal-entries`
- `GET /api/v1/finance/reports/trial-balance`
- `GET /api/v1/finance/reports/pnl`

### Inventory

- `GET /api/v1/inventory/items`
- `POST /api/v1/inventory/items`
- `GET /api/v1/inventory/warehouses`
- `POST /api/v1/inventory/warehouses`
- `GET /api/v1/inventory/stock`
- `GET /api/v1/inventory/movements`
- `POST /api/v1/inventory/movements`

### Sales

- `GET /api/v1/sales/leads`
- `POST /api/v1/sales/leads`
- `POST /api/v1/sales/leads/:id/convert`
- `GET /api/v1/sales/customers`
- `GET /api/v1/sales/orders`
- `POST /api/v1/sales/orders`
- `POST /api/v1/sales/orders/:id/confirm`
- `POST /api/v1/sales/orders/:id/fulfill`
- `POST /api/v1/sales/orders/:id/invoice`

### HRM

- `GET /api/v1/hrm/departments`
- `POST /api/v1/hrm/departments`
- `GET /api/v1/hrm/employees`
- `POST /api/v1/hrm/employees`
- `GET /api/v1/hrm/attendance`
- `POST /api/v1/hrm/attendance`
- `GET /api/v1/hrm/leave-requests`
- `POST /api/v1/hrm/leave-requests`
- `POST /api/v1/hrm/leave-requests/:id/approve`
- `POST /api/v1/hrm/leave-requests/:id/reject`

### Procurement

- `GET /api/v1/procurement/suppliers`
- `POST /api/v1/procurement/suppliers`
- `GET /api/v1/procurement/purchase-orders`
- `POST /api/v1/procurement/purchase-orders`
- `POST /api/v1/procurement/purchase-orders/:id/send`
- `POST /api/v1/procurement/purchase-orders/:id/receive`
- `POST /api/v1/procurement/purchase-orders/:id/invoice`

### Manufacturing

- `GET /api/v1/manufacturing/boms`
- `POST /api/v1/manufacturing/boms`
- `GET /api/v1/manufacturing/work-orders`
- `POST /api/v1/manufacturing/work-orders`
- `POST /api/v1/manufacturing/work-orders/:id/start`
- `POST /api/v1/manufacturing/work-orders/:id/complete`

### Projects

- `GET /api/v1/projects/projects`
- `POST /api/v1/projects/projects`
- `GET /api/v1/projects/projects/:id/tasks`
- `POST /api/v1/projects/projects/:id/tasks`
- `GET /api/v1/projects/tasks/:id/time-entries`
- `POST /api/v1/projects/tasks/:id/time-entries`

### SCM

- `GET /api/v1/scm/reorder-rules`
- `POST /api/v1/scm/reorder-rules`
- `GET /api/v1/scm/recommendations`

### Assets

- `GET /api/v1/assets/assets`
- `POST /api/v1/assets/assets`
- `GET /api/v1/assets/assets/:id/depreciation-entries`
- `POST /api/v1/assets/assets/:id/depreciate`
- `GET /api/v1/assets/assets/:id/maintenance`
- `POST /api/v1/assets/assets/:id/maintenance`

### DMS

- `GET /api/v1/dms/documents`
- `POST /api/v1/dms/documents`
- `GET /api/v1/dms/documents/:id/versions`
- `POST /api/v1/dms/documents/:id/versions`

### Workflow

- `GET /api/v1/workflow/approvals`
- `POST /api/v1/workflow/approvals`
- `POST /api/v1/workflow/approvals/:id/approve`
- `POST /api/v1/workflow/approvals/:id/reject`

### BI

- `GET /api/v1/bi/kpis`

### Admin / Audit

- `GET /api/v1/admin/audit-logs`

## Frontend Pages and Routes

- `/login` — login page
- `/register` — registration page
- `/dashboard` — main ERP dashboard
- `/profile` — profile page
- `/finance/chart-of-accounts`
- `/finance/journal-entries`
- `/finance/reports/trial-balance`
- `/inventory/items`
- `/inventory/warehouses`
- `/inventory/stock`
- `/inventory/movements`
- `/sales/leads`
- `/sales/orders`
- `/hrm/departments`
- `/hrm/employees`
- `/hrm/attendance`
- `/hrm/leave-requests`
- `/procurement/suppliers`
- `/procurement/purchase-orders`
- `/manufacturing/boms`
- `/manufacturing/work-orders`
- `/projects`
- `/scm/reorder-rules`
- `/scm/recommendations`
- `/assets`
- `/dms/documents`
- `/workflow/approvals`
- `/bi/kpis`
- `/admin/audit-logs`
- `/admin/users`
- `/settings/company`

## Role-Based Access

- `ADMIN`: full access to all admin pages and user management
- `FINANCE`: finance module pages
- `HR`: HR pages
- `SALES`: sales pages
- `INVENTORY`: inventory, procurement, manufacturing, and SCM pages
- `EMPLOYEE`: limited standard access

## Useful Notes

- The frontend wraps protected pages with `ProtectedRoute` and `AppShell`.
- The API wrapper in `frontend/src/lib/api.ts` handles token refresh automatically.
- The backend `auditLogger` middleware captures request metadata before routes.
- The `errorHandler` middleware returns structured error responses.

## Next Steps

- Add formal API documentation (OpenAPI/Swagger)
- Add unit and integration tests for backend and frontend
- Improve frontend form validation and role management UI
- Add production deployment instructions once the stack is containerized

