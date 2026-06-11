import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";
import { useAuth } from "../../auth/useAuth";

type ItemDto = { id: number; sku: string; name: string };

type StockRow = {
  itemId: number;
  sku: string;
  itemName: string;
  warehouseId: number;
  warehouseName: string;
  qty: number;
};

export function StockOverviewPage() {
  const { accessToken } = useAuth();

  const [items, setItems] = useState<ItemDto[]>([]);
  const [itemId, setItemId] = useState<number | null>(null);
  const [stock, setStock] = useState<StockRow[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadItems = async () => {
    if (!accessToken) return;
    const data = await apiFetch<ItemDto[]>("/api/v1/inventory/items", { method: "GET", token: accessToken });
    setItems(data);
    if (data.length > 0) setItemId(data[0].id);
  };

  const loadStock = async (selectedId: number) => {
    if (!accessToken) return;
    setError(null);
    setLoading(true);
    try {
      const data = await apiFetch<StockRow[]>(`/api/v1/inventory/stock?itemId=${selectedId}`, {
        method: "GET",
        token: accessToken,
      });
      setStock(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load stock");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!accessToken) return;
    loadItems().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken || !itemId) return;
    loadStock(itemId).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemId, accessToken]);

  const selectedLabel = useMemo(() => {
    const i = items.find((x) => x.id === itemId);
    return i ? `${i.sku} - ${i.name}` : "-";
  }, [items, itemId]);

  const itemIds = useMemo(() => items.map((i) => i.id), [items]);

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Stock Overview</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}
      <div style={{ display: "grid", gridTemplateColumns: "160px 1fr", gap: 8, alignItems: "center" }}>
        <label>Item</label>
        <select value={selectValueForIds(itemId, itemIds)} onChange={(e) => setItemId(Number(e.target.value))}>
          {items.map((i) => (
            <option key={i.id} value={i.id}>
              {i.sku} - {i.name}
            </option>
          ))}
        </select>
      </div>
      <p style={{ marginTop: 8 }}>Selected: {selectedLabel}</p>

      <h3 style={{ marginTop: 16 }}>By warehouse</h3>
      {loading ? (
        <p>Loading...</p>
      ) : stock.length === 0 ? (
        <p>No stock records yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Warehouse</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>Quantity</th>
            </tr>
          </thead>
          <tbody>
            {stock.map((s) => (
              <tr key={s.warehouseId}>
                <td style={{ padding: "6px 0" }}>{s.warehouseName}</td>
                <td style={{ padding: "6px 0", textAlign: "right" }}>{s.qty.toFixed(3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

