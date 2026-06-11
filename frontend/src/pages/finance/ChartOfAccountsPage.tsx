import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { useAuth } from "../../auth/useAuth";
import { FinanceNav } from "../../components/FinanceNav";

type AccountType = "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE";

type AccountDto = {
  id: number;
  companyId: number;
  code: string;
  name: string;
  type: AccountType;
};

export function ChartOfAccountsPage() {
  const { accessToken } = useAuth();
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState<AccountDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [code, setCode] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [type, setType] = useState<string>("ASSET");

  const types = useMemo(
    () => ["ASSET", "LIABILITY", "EQUITY", "REVENUE", "EXPENSE"] as const,
    [],
  );

  const load = async () => {
    if (!accessToken) return;
    setError(null);
    setLoading(true);
    try {
      const data = await apiFetch<AccountDto[]>("/api/v1/finance/chart-of-accounts", { method: "GET", token: accessToken });
      setAccounts(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const onCreate = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      const created = await apiFetch<AccountDto>(
        "/api/v1/finance/chart-of-accounts",
        {
          method: "POST",
          token: accessToken,
          body: JSON.stringify({ code, name, type }),
        },
      );
      setAccounts((prev) => [created, ...prev].sort((a, b) => a.code.localeCompare(b.code)));
      setCode("");
      setName("");
      setType("ASSET");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Chart of Accounts</h1>
      <FinanceNav />
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <div style={{ marginBottom: 16 }}>
        <h3>Create account</h3>
        <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 8, alignItems: "center" }}>
          <label htmlFor="coaCode">Code</label>
          <input id="coaCode" value={code} onChange={(e) => setCode(e.target.value)} />

          <label htmlFor="coaName">Name</label>
          <input id="coaName" value={name} onChange={(e) => setName(e.target.value)} />

          <label htmlFor="coaType">Type</label>
          <select id="coaType" aria-label="Account type" value={type} onChange={(e) => setType(e.target.value)}>
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div style={{ marginTop: 12 }}>
          <button type="button" onClick={onCreate} disabled={loading}>
            Add
          </button>
        </div>
      </div>

      <h3>Accounts</h3>
      {loading ? (
        <p>Loading...</p>
      ) : accounts.length === 0 ? (
        <p>No accounts yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Code</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Name</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Type</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.id}>
                <td style={{ padding: "6px 0" }}>{a.code}</td>
                <td style={{ padding: "6px 0" }}>{a.name}</td>
                <td style={{ padding: "6px 0" }}>{a.type}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

