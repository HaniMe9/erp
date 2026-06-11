import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";
import { useAuth } from "../../auth/useAuth";

type ItemDto = { id: number; sku: string; name: string };
type WarehouseDto = { id: number; name: string; location: string | null };
type ReorderRuleDto = {
  id: number;
  itemId: number;
  itemSku: string;
  itemName: string;
  warehouseId: number;
  warehouseName: string;
  reorderLevelQty: number;
  reorderTargetQty: number;
};

export function ReorderRulesPage() {
  const { accessToken } = useAuth();

  const [items, setItems] = useState<ItemDto[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseDto[]>([]);
  const [rules, setRules] = useState<ReorderRuleDto[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [itemId, setItemId] = useState<number | null>(null);
  const [warehouseId, setWarehouseId] = useState<number | null>(null);
  const [reorderLevelQty, setReorderLevelQty] = useState<string>("0");
  const [reorderTargetQty, setReorderTargetQty] = useState<string>("0");

  const loadAll = async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const [itemsData, whData, rulesData] = await Promise.all([
        apiFetch<ItemDto[]>("/api/v1/inventory/items", { method: "GET", token: accessToken }),
        apiFetch<WarehouseDto[]>("/api/v1/inventory/warehouses", { method: "GET", token: accessToken }),
        apiFetch<ReorderRuleDto[]>("/api/v1/scm/reorder-rules", { method: "GET", token: accessToken }),
      ]);
      setItems(itemsData);
      setWarehouses(whData);
      setRules(rulesData);

      if (itemsData.length > 0 && itemId == null) setItemId(itemsData[0].id);
      if (whData.length > 0 && warehouseId == null) setWarehouseId(whData[0].id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!accessToken) return;
    loadAll().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const itemOptions = useMemo(() => items.map((i) => ({ id: i.id, label: `${i.sku} - ${i.name}` })), [items]);
  const whOptions = useMemo(() => warehouses.map((w) => ({ id: w.id, label: `${w.name}` })), [warehouses]);
  const itemIds = useMemo(() => itemOptions.map((o) => o.id), [itemOptions]);
  const whIds = useMemo(() => whOptions.map((o) => o.id), [whOptions]);

  const create = async () => {
    if (!accessToken) return;
    if (!itemId || !warehouseId) return;
    setError(null);
    try {
      await apiFetch<any>("/api/v1/scm/reorder-rules", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          itemId,
          warehouseId,
          reorderLevelQty: Number(reorderLevelQty),
          reorderTargetQty: Number(reorderTargetQty),
        }),
      });
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    }
  };

  const del = async (id: number) => {
    if (!accessToken) return;
    setError(null);
    try {
      await apiFetch<any>(`/api/v1/scm/reorder-rules/${id}`, {
        method: "DELETE",
        token: accessToken,
        body: "{}",
      });
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Reorder Rules</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}
      {loading ? <p>Loading...</p> : null}

      <h3>Create rule</h3>
      <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: 8, alignItems: "center" }}>
        <label>Item</label>
        <select value={selectValueForIds(itemId, itemIds)} onChange={(e) => setItemId(Number(e.target.value))}>
          {itemOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>

        <label>Warehouse</label>
        <select
          value={selectValueForIds(warehouseId, whIds)}
          onChange={(e) => setWarehouseId(Number(e.target.value))}
        >
          {whOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>

        <label>Reorder Level</label>
        <input value={reorderLevelQty} onChange={(e) => setReorderLevelQty(e.target.value)} />

        <label>Reorder Target</label>
        <input value={reorderTargetQty} onChange={(e) => setReorderTargetQty(e.target.value)} />
      </div>

      <div style={{ marginTop: 12 }}>
        <button type="button" disabled={!itemId || !warehouseId || loading} onClick={create}>
          Save rule
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Existing rules</h3>
      {rules.length === 0 ? (
        <p>No rules yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Item</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Warehouse</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>Level</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>Target</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((r) => (
              <tr key={r.id}>
                <td style={{ padding: "6px 0" }}>{r.itemSku}</td>
                <td style={{ padding: "6px 0" }}>{r.warehouseName}</td>
                <td style={{ padding: "6px 0", textAlign: "right" }}>{r.reorderLevelQty.toFixed(3)}</td>
                <td style={{ padding: "6px 0", textAlign: "right" }}>{r.reorderTargetQty.toFixed(3)}</td>
                <td style={{ padding: "6px 0" }}>
                  <button type="button" onClick={() => del(r.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

