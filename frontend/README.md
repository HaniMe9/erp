# Frontend Documentation

This folder contains the React/Vite frontend for the ERP MVP.

## Purpose

The frontend is a role-aware single-page application that communicates with the backend REST API. It includes:

- Auth pages: login and registration
- ERP shell: sidebar, topbar, and protected content
- Role-based pages for finance, inventory, sales, HRM, procurement, manufacturing, projects, SCM, assets, DMS, workflow, BI, admin, and company settings

## Setup

### Prerequisites

- Node.js 18+
- npm 10+

### Install dependencies

```bash
cd frontend
npm install
```

### Run development server

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## Project Structure

- `src/main.tsx` — app bootstrap and provider wiring
- `src/router.tsx` — route definitions and role-based access
- `src/components/AppShell.tsx` — application shell layout
- `src/components/ProtectedRoute.tsx` — route protection and auth gating
- `src/auth/AuthContext.tsx` — auth provider and token state
- `src/auth/useAuth.ts` — helper hook for auth context
- `src/lib/api.ts` — shared API call wrapper and token refresh logic
- `src/pages/*` — page views for each ERP section
- `src/rbac/moduleAccess.ts` — sidebar menu configuration by role
- `src/index.css` — shared presentation and form styling

## Authentication and API

The frontend stores tokens in `localStorage`:

- `erp_access_token`
- `erp_refresh_token`

`src/lib/api.ts` is the main helper for all API requests.

It handles:

- JSON request/response handling
- attaching `Authorization: Bearer <token>` headers
- retrying requests on `401` via refresh token
- triggering global logout if refresh fails

## Important Routes

The frontend routes are defined in `src/router.tsx`.

### Public routes

- `/login`
- `/register`

### Protected routes

- `/dashboard`
- `/profile`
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

## Role Definitions

The frontend uses the following role codes:

- `ADMIN`
- `FINANCE`
- `HR`
- `SALES`
- `INVENTORY`
- `EMPLOYEE`

These roles determine the sidebar menu and access to protected pages.

## Styling

The current styling is primarily in `src/index.css`.

- `.app-shell`, `.app-sidebar`, `.app-main`, `.app-content` — shell layout
- `.auth-page`, `.auth-card`, `.auth-field` — login/register form styling
- `.settings-form` — company settings form

## Notes

- The frontend uses Vite for fast development and HMR.
- The default API base URL is `http://localhost:4000` via `VITE_API_BASE_URL`.
- To change the backend host, add a `.env` file in `frontend/` with `VITE_API_BASE_URL=http://<host>:<port>`.
