import { useEffect, useState } from "react";

import { apiFetch } from "../../lib/api";
import { useAuth } from "../../auth/useAuth";

type Recommendation = {
  ruleId: number;
  itemId: number;
  itemSku: string;
  itemName: string;
  warehouseId: number;
  warehouseName: string;
  currentStock: number;
  reorderLevelQty: number;
  suggestedQty: number;
};

export function ScmRecommendationsPage() {
  const { accessToken } = useAuth();

  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<Recommendation[]>("/api/v1/scm/recommendations", { method: "GET", token: accessToken });
      setRecs(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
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
      <h1 style={{ marginTop: 0 }}>SCM Recommendations</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}
      {loading ? <p>Loading...</p> : null}

      <button type="button" disabled={!accessToken || loading} onClick={load}>
        Refresh
      </button>

      <h3 style={{ marginTop: 24 }}>Low stock items</h3>
      {recs.length === 0 ? (
        <p>No reorder recommendations.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Item</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Warehouse</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>Current</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>Level</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>Suggested Qty</th>
            </tr>
          </thead>
          <tbody>
            {recs.map((r) => (
              <tr key={r.ruleId}>
                <td style={{ padding: "6px 0" }}>{r.itemSku}</td>
                <td style={{ padding: "6px 0" }}>{r.warehouseName}</td>
                <td style={{ padding: "6px 0", textAlign: "right" }}>{r.currentStock.toFixed(3)}</td>
                <td style={{ padding: "6px 0", textAlign: "right" }}>{r.reorderLevelQty.toFixed(3)}</td>
                <td style={{ padding: "6px 0", textAlign: "right" }}>{r.suggestedQty.toFixed(3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

