import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";
import { useAuth } from "../../auth/useAuth";

type ItemDto = { id: number; sku: string; name: string };
type BomLineDto = { id: number; componentItemId: number; componentSku: string; componentName: string; qtyPer: number };
type BomDto = {
  id: number;
  companyId: number;
  finishedItemId: number;
  finishedSku: string;
  finishedName: string;
  name: string;
  status: string;
  lines: BomLineDto[];
};

type LineDraft = { componentItemId: number; qtyPer: string };

export function BomsPage() {
  const { accessToken } = useAuth();

  const [items, setItems] = useState<ItemDto[]>([]);
  const [boms, setBoms] = useState<BomDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [finishedItemId, setFinishedItemId] = useState<number | null>(null);
  const [name, setName] = useState<string>("Main BOM");
  const [status, setStatus] = useState<string>("ACTIVE");
  const [lines, setLines] = useState<LineDraft[]>([
    { componentItemId: 0, qtyPer: "" },
    { componentItemId: 0, qtyPer: "" },
  ]);

  const load = async () => {
    if (!accessToken) return;
    setError(null);
    const [itemData, bomData] = await Promise.all([
      apiFetch<ItemDto[]>("/api/v1/inventory/items", { method: "GET", token: accessToken }),
      apiFetch<BomDto[]>("/api/v1/manufacturing/boms", { method: "GET", token: accessToken }),
    ]);
    setItems(itemData);
    setBoms(bomData);
    if (itemData.length > 0 && finishedItemId == null) setFinishedItemId(itemData[0].id);
    const firstId = itemData[0]?.id ?? 0;
    setLines((prev) => prev.map((l) => ({ ...l, componentItemId: l.componentItemId || firstId })));
  };

  useEffect(() => {
    if (!accessToken) return;
    load().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const itemOptions = useMemo(() => items.map((i) => ({ id: i.id, label: `${i.sku} - ${i.name}` })), [items]);
  const itemIds = useMemo(() => itemOptions.map((o) => o.id), [itemOptions]);

  const addLine = () => {
    const firstId = items[0]?.id ?? 0;
    setLines((prev) => [...prev, { componentItemId: firstId, qtyPer: "" }]);
  };

  const updateLine = (idx: number, patch: Partial<LineDraft>) => {
    setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
  };

  const createBom = async () => {
    if (!accessToken) return;
    if (!finishedItemId) return;
    setError(null);
    try {
      const payload = {
        finishedItemId,
        name,
        status,
        lines: lines
          .filter((l) => l.componentItemId && l.qtyPer !== "")
          .map((l) => ({ componentItemId: l.componentItemId, qtyPer: Number(l.qtyPer) })),
      };
      if (payload.lines.length === 0) throw new Error("Add at least one BOM line");

      await apiFetch<any>("/api/v1/manufacturing/boms", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify(payload),
      });
      setName("Main BOM");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create BOM failed");
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>BOMs</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <h3>Create/Replace BOM</h3>
      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 8, alignItems: "center" }}>
        <label>Finished Item</label>
        <select
          value={selectValueForIds(finishedItemId, itemIds)}
          onChange={(e) => setFinishedItemId(Number(e.target.value))}
        >
          {itemOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} />
        <label>Status</label>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>
      </div>

      <div style={{ marginTop: 16 }}>
        <h4>Components</h4>
        {lines.map((l, idx) => (
          <div key={idx} style={{ display: "grid", gridTemplateColumns: "260px 1fr 80px", gap: 8, alignItems: "center", marginBottom: 8 }}>
            <select
              value={selectValueForIds(l.componentItemId, itemIds)}
              onChange={(e) => updateLine(idx, { componentItemId: Number(e.target.value) })}
            >
              {itemOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            <input placeholder="Qty per" value={l.qtyPer} onChange={(e) => updateLine(idx, { qtyPer: e.target.value })} />
            <button type="button" onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}>Remove</button>
          </div>
        ))}
        <div style={{ marginTop: 8 }}>
          <button type="button" onClick={addLine}>Add line</button>
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <button type="button" onClick={createBom} disabled={!finishedItemId}>
          Save BOM
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Existing BOMs</h3>
      {boms.length === 0 ? (
        <p>No BOMs yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Finished</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Name</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Status</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Components</th>
            </tr>
          </thead>
          <tbody>
            {boms.map((b) => (
              <tr key={b.id}>
                <td style={{ padding: "6px 0" }}>{b.finishedSku} - {b.finishedName}</td>
                <td style={{ padding: "6px 0" }}>{b.name}</td>
                <td style={{ padding: "6px 0" }}>{b.status}</td>
                <td style={{ padding: "6px 0" }}>
                  {b.lines.map((l) => `${l.componentSku}(${l.qtyPer})`).join(", ")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

