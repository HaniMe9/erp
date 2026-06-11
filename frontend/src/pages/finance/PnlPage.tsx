import { useEffect, useState } from "react";

import { apiFetch } from "../../lib/api";
import { useAuth } from "../../auth/useAuth";
import { FinanceNav } from "../../components/FinanceNav";

type PnlReport = {
  from: string;
  to: string;
  revenueTotal: number;
  expenseTotal: number;
  netProfit: number;
};

export function PnlPage() {
  const { accessToken } = useAuth();
  const [from, setFrom] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [to, setTo] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<PnlReport | null>(null);

  const run = async () => {
    if (!accessToken) return;
    setError(null);
    setLoading(true);
    try {
      const data = await apiFetch<PnlReport>(
        `/api/v1/finance/reports/pnl?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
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
      <h1 style={{ marginTop: 0 }}>Profit & Loss</h1>
      <FinanceNav />
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <label htmlFor="pnlFrom">From</label>
        <input id="pnlFrom" value={from} onChange={(e) => setFrom(e.target.value)} />
        <label htmlFor="pnlTo">To</label>
        <input id="pnlTo" value={to} onChange={(e) => setTo(e.target.value)} />
      </div>

      <button type="button" onClick={run} disabled={loading}>
        {loading ? "Loading..." : "Run report"}
      </button>

      {report ? (
        <div style={{ marginTop: 16 }}>
          <p>
            Period: {report.from} → {report.to}
          </p>
          <table className="payroll-results">
            <tbody>
              <tr>
                <td>Revenue</td>
                <td>{report.revenueTotal.toFixed(2)}</td>
              </tr>
              <tr>
                <td>Expenses</td>
                <td>{report.expenseTotal.toFixed(2)}</td>
              </tr>
              <tr>
                <td>
                  <b>Net profit</b>
                </td>
                <td>
                  <b>{report.netProfit.toFixed(2)}</b>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

