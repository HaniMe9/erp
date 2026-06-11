import { useEffect, useState } from "react";

import { apiFetch } from "../../lib/api";
import { useAuth } from "../../auth/useAuth";

type ApprovalDto = {
  id: number;
  entityType: string;
  entityId: number;
  action: string;
  status: string;
  note: string | null;
  createdAt: string;
};

export function ApprovalsPage() {
  const { accessToken } = useAuth();

  const [approvals, setApprovals] = useState<ApprovalDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [entityType, setEntityType] = useState("PURCHASE_ORDER");
  const [entityId, setEntityId] = useState("");
  const [action, setAction] = useState("INVOICE");
  const [note, setNote] = useState("");

  const load = async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<ApprovalDto[]>("/api/v1/workflow/approvals", { method: "GET", token: accessToken });
      setApprovals(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load approvals");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!accessToken) return;
    load().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const createApproval = async () => {
    if (!accessToken) return;
    const eid = Number(entityId);
    if (!entityType || !Number.isFinite(eid)) return;
    setError(null);
    setLoading(true);
    try {
      await apiFetch<any>("/api/v1/workflow/approvals", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          entityType,
          entityId: eid,
          action,
          note: note || undefined,
        }),
      });
      setEntityId("");
      setNote("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create approval failed");
    } finally {
      setLoading(false);
    }
  };

  const decide = async (id: number, status: "APPROVED" | "REJECTED") => {
    if (!accessToken) return;
    setError(null);
    setLoading(true);
    try {
      const url = status === "APPROVED" ? `/api/v1/workflow/approvals/${id}/approve` : `/api/v1/workflow/approvals/${id}/reject`;
      await apiFetch<any>(url, { method: "POST", token: accessToken, body: JSON.stringify({ note: note || undefined }) });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Decision failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Approvals</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}
      {loading ? <p>Loading...</p> : null}

      <h3>Create approval request</h3>
      <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 8, alignItems: "center" }}>
        <label>Entity Type</label>
        <input value={entityType} onChange={(e) => setEntityType(e.target.value)} />
        <label>Entity ID</label>
        <input value={entityId} onChange={(e) => setEntityId(e.target.value)} />
        <label>Action</label>
        <input value={action} onChange={(e) => setAction(e.target.value)} />
        <label>Note</label>
        <input value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={createApproval} disabled={!entityType || !entityId || loading}>
          Create
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Approvals list</h3>
      {approvals.length === 0 ? (
        <p>No approvals.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>ID</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Entity</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Action</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Status</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Decide</th>
            </tr>
          </thead>
          <tbody>
            {approvals.map((a) => (
              <tr key={a.id}>
                <td style={{ padding: "6px 0" }}>{a.id}</td>
                <td style={{ padding: "6px 0" }}>
                  {a.entityType} #{a.entityId}
                </td>
                <td style={{ padding: "6px 0" }}>{a.action}</td>
                <td style={{ padding: "6px 0" }}>{a.status}</td>
                <td style={{ padding: "6px 0" }}>
                  {a.status === "PENDING" ? (
                    <>
                      <button type="button" onClick={() => decide(a.id, "APPROVED")} disabled={loading}>
                        Approve
                      </button>{" "}
                      <button type="button" onClick={() => decide(a.id, "REJECTED")} disabled={loading}>
                        Reject
                      </button>
                    </>
                  ) : (
                    <span>-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

