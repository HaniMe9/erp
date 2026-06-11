import { useEffect, useState } from "react";

import { apiFetch } from "../../lib/api";
import { useAuth } from "../../auth/useAuth";

type AuditRow = {
  id: number;
  companyId: number;
  userId: number | null;
  action: string;
  requestMethod: string;
  requestPath: string;
  createdAt: string;
};

export function AuditLogsPage() {
  const { accessToken } = useAuth();
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<AuditRow[]>("/api/v1/admin/audit-logs?limit=50", { method: "GET", token: accessToken });
      setRows(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load audit logs");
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
      <h1 style={{ marginTop: 0 }}>Audit Logs</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}
      {loading ? <p>Loading...</p> : null}

      <button type="button" onClick={load} disabled={!accessToken || loading}>
        Refresh
      </button>

      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 16 }}>
        <thead>
          <tr>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Time</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>User</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Action</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Request</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td style={{ padding: "6px 0" }}>{new Date(r.createdAt).toISOString().slice(0, 19)}</td>
              <td style={{ padding: "6px 0" }}>{r.userId ?? "-"}</td>
              <td style={{ padding: "6px 0" }}>{r.action}</td>
              <td style={{ padding: "6px 0" }}>
                {r.requestMethod} {r.requestPath}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

