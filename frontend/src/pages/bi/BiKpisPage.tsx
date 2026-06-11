import { useEffect, useState } from "react";

import { apiFetch } from "../../lib/api";
import { useAuth } from "../../auth/useAuth";

type Kpis = {
  projectsCount: number;
  openPurchaseOrders: number;
  assetsCount: number;
  pendingApprovals: number;
  lowStockRecommendationsCount: number;
};

export function BiKpisPage() {
  const { accessToken } = useAuth();

  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<Kpis>("/api/v1/bi/kpis", { method: "GET", token: accessToken });
      setKpis(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load KPIs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!accessToken) return;
    load().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>BI KPIs</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}
      {loading ? <p>Loading...</p> : null}
      {kpis ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
          <div style={{ border: "1px solid #ccc", padding: 12 }}>
            <b>Projects</b>
            <div>{kpis.projectsCount}</div>
          </div>
          <div style={{ border: "1px solid #ccc", padding: 12 }}>
            <b>Open Purchase Orders</b>
            <div>{kpis.openPurchaseOrders}</div>
          </div>
          <div style={{ border: "1px solid #ccc", padding: 12 }}>
            <b>Assets</b>
            <div>{kpis.assetsCount}</div>
          </div>
          <div style={{ border: "1px solid #ccc", padding: 12 }}>
            <b>Pending Approvals</b>
            <div>{kpis.pendingApprovals}</div>
          </div>
          <div style={{ gridColumn: "span 2", border: "1px solid #ccc", padding: 12 }}>
            <b>Low Stock Recommendations</b>
            <div>{kpis.lowStockRecommendationsCount}</div>
          </div>
        </div>
      ) : null}

      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={load} disabled={!accessToken || loading}>
          Refresh
        </button>
      </div>
    </div>
  );
}

