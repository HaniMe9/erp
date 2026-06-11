# Backend Documentation

This directory contains the ERP backend API built with Node.js, Express, TypeScript, and MySQL.

## Overview

The backend exposes a modular REST API for ERP domains such as authentication, finance, inventory, sales, HRM, procurement, manufacturing, projects, SCM, assets, DMS, workflow, BI, admin, and company settings.

### Key files

- `src/server.ts` — Express app bootstrap, middleware, health route
- `src/routes.ts` — registration of module routers under `/api/v1/*`
- `src/db/pool.ts` — MySQL connection pooling
- `src/db/schema.sql` — database schema definition
- `src/db/seed-demo.ts` — demo seed data generator
- `src/middleware/auditLogger.ts` — request auditing middleware
- `src/middleware/errorHandler.ts` — centralized error handling

## Setup

### Install

```bash
cd backend
npm install
```

### Environment

Use `backend/.env` to configure the app. The required variables are:

```env
PORT=4000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=erp
JWT_ACCESS_SECRET=<strong-secret>
JWT_REFRESH_SECRET=<strong-secret>
```

Optional variables:

- `JWT_ACCESS_TTL_SECONDS`
- `JWT_REFRESH_TTL_SECONDS`

### Create database schema

Run the SQL schema in MySQL:

```bash
mysql -u <user> -p < DB_NAME < backend/src/db/schema.sql
```

### Run development server

```bash
npm run dev
```

### Build for production

```bash
npm run build
npm start
```

### Seed demo data

```bash
npm run seed-demo
```

The seed script creates a demo company, a demo admin user, sample inventory and sales data, and prints login credentials.

## API Endpoint Summary

### Authentication

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `GET /api/v1/auth/me`
- `GET /api/v1/auth/users` (ADMIN only)
- `POST /api/v1/auth/users` (ADMIN only)

### Company settings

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

### Audit / Admin

- `GET /api/v1/admin/audit-logs`

## Database

- `src/db/schema.sql` defines the schema.
- `src/db/pool.ts` manages the MySQL connection pool.
- `src/db/seed-demo.ts` creates demo data and provides demo login credentials.

## Main Middleware

- `auditLogger`: logs request metadata for auditing.
- `errorHandler`: sends structured error responses and catches thrown errors.
- `requireAuth`: protects routes that require authentication.
- `requireRole(...)`: restricts routes by role.

## Development Notes

- The app uses TypeScript with `ts-node-dev` for hot reload in development.
- Backend code is compiled with `npm run build` into `dist/`.
- Avoid committing production secrets to version control.

## Recommended Workflow

1. Start MySQL and create the `erp` database.
2. Configure `backend/.env`.
3. Run `npm install`.
4. Run `npm run dev`.
5. Run `npm run seed-demo` if you want sample data.
6. Test the API with the frontend or Postman.
