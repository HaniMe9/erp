import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";
import { useAuth } from "../../auth/useAuth";
import { FinanceNav } from "../../components/FinanceNav";

type AccountDto = {
  id: number;
  companyId: number;
  code: string;
  name: string;
  type: string;
};

type JournalEntryDto = {
  id: number;
  companyId: number;
  date: string;
  reference: string | null;
  memo: string | null;
  lines: { id: number; accountId: number; debit: number; credit: number }[];
};

type LineDraft = {
  accountId: number;
  debit: string;
  credit: string;
};

export function JournalEntriesPage() {
  const { accessToken } = useAuth();

  const [accounts, setAccounts] = useState<AccountDto[]>([]);
  const [entries, setEntries] = useState<JournalEntryDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [reference, setReference] = useState<string>("");
  const [memo, setMemo] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [lines, setLines] = useState<LineDraft[]>([
    { accountId: 0, debit: "", credit: "" },
    { accountId: 0, debit: "", credit: "" },
  ]);

  const loadAccounts = async () => {
    if (!accessToken) return;
    const data = await apiFetch<AccountDto[]>("/api/v1/finance/chart-of-accounts", {
      method: "GET",
      token: accessToken,
    });
    setAccounts(data);
    setLines((prev) => {
      if (data.length === 0) return prev;
      const firstId = data[0].id;
      return prev.map((l) => ({ ...l, accountId: l.accountId || firstId }));
    });
  };

  const loadEntries = async () => {
    if (!accessToken) return;
    const data = await apiFetch<JournalEntryDto[]>("/api/v1/finance/journal-entries?limit=50", {
      method: "GET",
      token: accessToken,
    });
    setEntries(data);
  };

  useEffect(() => {
    if (!accessToken) return;
    setError(null);
    loadAccounts()
      .then(() => loadEntries())
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const addLine = () => {
    const fallbackId = accounts[0]?.id ?? 0;
    setLines((prev) => [...prev, { accountId: fallbackId, debit: "", credit: "" }]);
  };

  const updateLine = (idx: number, patch: Partial<LineDraft>) => {
    setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
  };

  const onSubmit = async () => {
    if (!accessToken) return;
    setError(null);
    setSubmitting(true);
    try {
      const payload = {
        date,
        reference: reference || undefined,
        memo: memo || undefined,
        lines: lines.map((l) => ({
          accountId: Number(l.accountId),
          debit: Number(l.debit || 0),
          credit: Number(l.credit || 0),
        })),
      };

      const created = await apiFetch<JournalEntryDto>("/api/v1/finance/journal-entries", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify(payload),
      });
      setEntries((prev) => [created, ...prev]);
      setReference("");
      setMemo("");
      setLines([
        { accountId: accounts[0]?.id ?? 0, debit: "", credit: "" },
        { accountId: accounts[0]?.id ?? 0, debit: "", credit: "" },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setSubmitting(false);
    }
  };

  const accountOptions = useMemo(
    () => accounts.map((a) => ({ id: a.id, label: `${a.code} - ${a.name}` })),
    [accounts],
  );
  const accountIds = useMemo(() => accountOptions.map((a) => a.id), [accountOptions]);

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Journal Entries</h1>
      <FinanceNav />
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <h3>Create entry</h3>
      <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 8, alignItems: "center" }}>
        <label htmlFor="jeDate">Date</label>
        <input id="jeDate" value={date} onChange={(e) => setDate(e.target.value)} />

        <label htmlFor="jeReference">Reference</label>
        <input id="jeReference" value={reference} onChange={(e) => setReference(e.target.value)} />

        <label htmlFor="jeMemo">Memo</label>
        <input id="jeMemo" value={memo} onChange={(e) => setMemo(e.target.value)} />
      </div>

      <div style={{ marginTop: 16 }}>
        <h4>Lines (debits + credits must balance)</h4>
        {lines.map((l, idx) => (
          <div
            key={idx}
            style={{ display: "grid", gridTemplateColumns: "260px 1fr 1fr 80px", gap: 8, alignItems: "center", marginBottom: 8 }}
          >
            <select
              aria-label={`Account line ${idx + 1}`}
              value={selectValueForIds(l.accountId, accountIds)}
              onChange={(e) => updateLine(idx, { accountId: Number(e.target.value) })}
            >
              {accountOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            <input
              placeholder="Debit"
              value={l.debit}
              onChange={(e) => updateLine(idx, { debit: e.target.value })}
            />
            <input
              placeholder="Credit"
              value={l.credit}
              onChange={(e) => updateLine(idx, { credit: e.target.value })}
            />
            <button type="button" onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}>
              Remove
            </button>
          </div>
        ))}

        <div style={{ marginTop: 8 }}>
          <button type="button" onClick={addLine}>
            Add line
          </button>
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <button type="button" onClick={onSubmit} disabled={submitting || lines.length < 2}>
          {submitting ? "Posting..." : "Post entry"}
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Recent entries</h3>
      {entries.length === 0 ? (
        <p>No entries yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Date</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Reference</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Lines</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.id}>
                <td style={{ padding: "6px 0" }}>{e.date}</td>
                <td style={{ padding: "6px 0" }}>{e.reference ?? "-"}</td>
                <td style={{ padding: "6px 0" }}>{e.lines.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

