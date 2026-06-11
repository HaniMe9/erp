import { useEffect, useState } from "react";

import { apiFetch } from "../../lib/api";
import { useAuth } from "../../auth/useAuth";
import { FinanceNav } from "../../components/FinanceNav";

type TrialBalanceRow = {
  accountId: number;
  code: string;
  name: string;
  type: string;
  debitTotal: number;
  creditTotal: number;
};

type TrialBalanceReport = {
  from: string;
  to: string;
  rows: TrialBalanceRow[];
};

export function TrialBalancePage() {
  const { accessToken } = useAuth();

  const [from, setFrom] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [to, setTo] = useState<string>(() => new Date().toISOString().slice(0, 10));

  const [loading, setLoading] = useState<boolean>(false);
  const [report, setReport] = useState<TrialBalanceReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (!accessToken) return;
    setError(null);
    setLoading(true);
    try {
      const data = await apiFetch<TrialBalanceReport>(
        `/api/v1/finance/reports/trial-balance?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
        { method: "GET", token: accessToken },
      );
      setReport(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load report");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!accessToken) return;
    run().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Trial Balance</h1>
      <FinanceNav />
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <label htmlFor="tbFrom">From</label>
        <input id="tbFrom" value={from} onChange={(e) => setFrom(e.target.value)} />
        <label htmlFor="tbTo">To</label>
        <input id="tbTo" value={to} onChange={(e) => setTo(e.target.value)} />
      </div>

      <button type="button" onClick={run} disabled={loading}>
        {loading ? "Loading..." : "Run report"}
      </button>

      {report ? (
        <div style={{ marginTop: 16 }}>
          <p>
            Period: {report.from} → {report.to}
          </p>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Code</th>
                <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Account</th>
                <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Type</th>
                <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>Debit</th>
                <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>Credit</th>
              </tr>
            </thead>
            <tbody>
              {report.rows.map((r) => (
                <tr key={r.accountId}>
                  <td style={{ padding: "6px 0" }}>{r.code}</td>
                  <td style={{ padding: "6px 0" }}>{r.name}</td>
                  <td style={{ padding: "6px 0" }}>{r.type}</td>
                  <td style={{ padding: "6px 0", textAlign: "right" }}>{r.debitTotal.toFixed(2)}</td>
                  <td style={{ padding: "6px 0", textAlign: "right" }}>{r.creditTotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

