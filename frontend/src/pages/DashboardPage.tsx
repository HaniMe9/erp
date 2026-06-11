import { useAuth } from "../auth/useAuth";
import { modulesForRoles } from "../rbac/moduleAccess";
import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../lib/api";

type DashboardKpis = {
  projectsCount: number;
  usersCount: number;
  openPurchaseOrders: number;
  assetsCount: number;
  pendingApprovals: number;
  lowStockRecommendationsCount: number;
  salesOrdersCount: number;
  employeesCount: number;
};

export function DashboardPage() {
  const { user, accessToken } = useAuth();
  const modules = modulesForRoles(user?.roles);
  const token = useMemo(() => accessToken ?? "", [accessToken]);
  const [kpis, setKpis] = useState<DashboardKpis | null>(null);
  const [kpiError, setKpiError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!token) return;
      try {
        const data = await apiFetch<DashboardKpis>("/api/v1/bi/kpis", { method: "GET", token });
        setKpis(data);
        setKpiError(null);
      } catch (err) {
        setKpiError(err instanceof Error ? err.message : "Failed to load KPIs");
      }
    };
    load();
  }, [token]);

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">
        {user ? (
          <>
            Welcome back, <b>{user.fullName}</b>. Company ID: <b>{user.companyId}</b>.
          </>
        ) : (
          "Welcome."
        )}
      </p>

      {kpis ? (
        <div className="kpi-grid">
          <div className="kpi-card"><span>Users</span><strong>{kpis.usersCount}</strong></div>
          <div className="kpi-card"><span>Projects</span><strong>{kpis.projectsCount}</strong></div>
          <div className="kpi-card"><span>Employees</span><strong>{kpis.employeesCount}</strong></div>
          <div className="kpi-card"><span>Sales Orders</span><strong>{kpis.salesOrdersCount}</strong></div>
          <div className="kpi-card"><span>Open Purchase Orders</span><strong>{kpis.openPurchaseOrders}</strong></div>
          <div className="kpi-card"><span>Pending Approvals</span><strong>{kpis.pendingApprovals}</strong></div>
          <div className="kpi-card"><span>Assets</span><strong>{kpis.assetsCount}</strong></div>
          <div className="kpi-card"><span>Low Stock Alerts</span><strong>{kpis.lowStockRecommendationsCount}</strong></div>
        </div>
      ) : kpiError ? (
        <p className="auth-error">{kpiError}</p>
      ) : (
        <p>Loading dashboard KPIs...</p>
      )}

      <div className="module-grid">
        {modules.map((m) => (
          <a key={m.key} className="module-card" href={m.href}>
            <div className="module-card-title">{m.label}</div>
            <div className="module-card-desc">{m.description}</div>
            <div className="module-card-cta">Open →</div>
          </a>
        ))}
      </div>
    </div>
  );
}

