import { Navigate, Route, Routes } from "react-router-dom";
import type { ReactElement } from "react";

import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppShell } from "./components/AppShell";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { ProfilePage } from "./pages/ProfilePage";
import { RegisterPage } from "./pages/RegisterPage";
import { ChartOfAccountsPage } from "./pages/finance/ChartOfAccountsPage";
import { JournalEntriesPage } from "./pages/finance/JournalEntriesPage";
import { TrialBalancePage } from "./pages/finance/TrialBalancePage";
import { PayrollPage } from "./pages/finance/PayrollPage";
import { PnlPage } from "./pages/finance/PnlPage";
import { InventoryItemsPage } from "./pages/inventory/InventoryItemsPage";
import { WarehousesPage } from "./pages/inventory/WarehousesPage";
import { StockOverviewPage } from "./pages/inventory/StockOverviewPage";
import { InventoryMovementsPage } from "./pages/inventory/InventoryMovementsPage";
import { LeadsPage } from "./pages/sales/LeadsPage";
import { SalesOrdersPage } from "./pages/sales/SalesOrdersPage";
import { DepartmentsPage } from "./pages/hrm/DepartmentsPage";
import { EmployeesPage } from "./pages/hrm/EmployeesPage";
import { AttendancePage } from "./pages/hrm/AttendancePage";
import { LeaveRequestsPage } from "./pages/hrm/LeaveRequestsPage";
import { RecruitmentPage } from "./pages/hrm/RecruitmentPage";
import { PerformancePage } from "./pages/hrm/PerformancePage";
import { TrainingPage } from "./pages/hrm/TrainingPage";
import { SuppliersPage } from "./pages/procurement/SuppliersPage";
import { PurchaseOrdersPage } from "./pages/procurement/PurchaseOrdersPage";
import { BomsPage } from "./pages/manufacturing/BomsPage";
import { WorkOrdersPage } from "./pages/manufacturing/WorkOrdersPage";
import { ProjectsPage } from "./pages/projects/ProjectsPage";
import { ReorderRulesPage } from "./pages/scm/ReorderRulesPage";
import { ScmRecommendationsPage } from "./pages/scm/ScmRecommendationsPage";
import { AssetsPage } from "./pages/assets/AssetsPage";
import { DmsDocumentsPage } from "./pages/dms/DmsDocumentsPage";
import { ApprovalsPage } from "./pages/workflow/ApprovalsPage";
import { BiKpisPage } from "./pages/bi/BiKpisPage";
import { AuditLogsPage } from "./pages/admin/AuditLogsPage";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage";
import type { RoleCode } from "./auth/AuthContext";
import { CompanySettingsPage } from "./pages/settings/CompanySettingsPage";

const withShell = (element: ReactElement, allowedRoles?: RoleCode[]) => (
  <ProtectedRoute allowedRoles={allowedRoles}>
    <AppShell>{element}</AppShell>
  </ProtectedRoute>
);

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={withShell(<DashboardPage />)} />
      <Route path="/dashboard" element={withShell(<DashboardPage />)} />
      <Route path="/profile" element={withShell(<ProfilePage />)} />

      <Route
        path="/finance/chart-of-accounts"
        element={withShell(<ChartOfAccountsPage />, ["ADMIN", "FINANCE"])}
      />
      <Route
        path="/finance/journal-entries"
        element={withShell(<JournalEntriesPage />, ["ADMIN", "FINANCE"])}
      />
      <Route
        path="/finance/reports/trial-balance"
        element={withShell(<TrialBalancePage />, ["ADMIN", "FINANCE"])}
      />
      <Route path="/finance/reports/pnl" element={withShell(<PnlPage />, ["ADMIN", "FINANCE"])} />
      <Route path="/finance/payroll" element={withShell(<PayrollPage />, ["ADMIN", "FINANCE"])} />

      <Route
        path="/inventory/items"
        element={withShell(<InventoryItemsPage />, ["ADMIN", "INVENTORY"])}
      />
      <Route
        path="/inventory/warehouses"
        element={withShell(<WarehousesPage />, ["ADMIN", "INVENTORY"])}
      />
      <Route
        path="/inventory/stock"
        element={withShell(<StockOverviewPage />, ["ADMIN", "INVENTORY"])}
      />
      <Route
        path="/inventory/movements"
        element={withShell(<InventoryMovementsPage />, ["ADMIN", "INVENTORY"])}
      />

      <Route path="/sales/leads" element={withShell(<LeadsPage />, ["ADMIN", "SALES"])} />
      <Route path="/sales/orders" element={withShell(<SalesOrdersPage />, ["ADMIN", "SALES"])} />

      <Route path="/hrm/departments" element={withShell(<DepartmentsPage />, ["ADMIN", "HR"])} />
      <Route path="/hrm/employees" element={withShell(<EmployeesPage />, ["ADMIN", "HR"])} />
      <Route path="/hrm/recruitment" element={withShell(<RecruitmentPage />, ["ADMIN", "HR"])} />
      <Route path="/hrm/performance" element={withShell(<PerformancePage />, ["ADMIN", "HR"])} />
      <Route path="/hrm/training" element={withShell(<TrainingPage />, ["ADMIN", "HR"])} />
      <Route path="/hrm/attendance" element={withShell(<AttendancePage />, ["ADMIN", "HR"])} />
      <Route path="/hrm/leave-requests" element={withShell(<LeaveRequestsPage />, ["ADMIN", "HR"])} />

      <Route path="/procurement/suppliers" element={withShell(<SuppliersPage />, ["ADMIN", "INVENTORY"])} />
      <Route path="/procurement/purchase-orders" element={withShell(<PurchaseOrdersPage />, ["ADMIN", "INVENTORY"])} />

      <Route path="/manufacturing/boms" element={withShell(<BomsPage />, ["ADMIN", "INVENTORY"])} />
      <Route path="/manufacturing/work-orders" element={withShell(<WorkOrdersPage />, ["ADMIN", "INVENTORY"])} />

      <Route path="/projects" element={withShell(<ProjectsPage />)} />

      <Route path="/scm/reorder-rules" element={withShell(<ReorderRulesPage />, ["ADMIN", "INVENTORY"])} />
      <Route path="/scm/recommendations" element={withShell(<ScmRecommendationsPage />, ["ADMIN", "INVENTORY"])} />

      <Route path="/assets" element={withShell(<AssetsPage />, ["ADMIN", "FINANCE"])} />

      <Route path="/dms/documents" element={withShell(<DmsDocumentsPage />)} />

      <Route path="/workflow/approvals" element={withShell(<ApprovalsPage />)} />
      <Route path="/bi/kpis" element={withShell(<BiKpisPage />, ["ADMIN", "FINANCE"])} />
      <Route path="/admin/audit-logs" element={withShell(<AuditLogsPage />, ["ADMIN"])} />
      <Route path="/admin/users" element={withShell(<AdminUsersPage />, ["ADMIN"])} />
      <Route path="/settings/company" element={withShell(<CompanySettingsPage />, ["ADMIN"])} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

