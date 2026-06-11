import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";
import { useAuth } from "../../auth/useAuth";

type ItemDto = { id: number; sku: string; name: string };
type WorkOrderDto = {
  id: number;
  status: string;
  finishedItemId: number;
  finishedSku: string;
  finishedName: string;
  qtyPlanned: number;
  qtyCompleted: number | null;
  orderDate: string;
  memo: string | null;
};

export function WorkOrdersPage() {
  const { accessToken } = useAuth();

  const [items, setItems] = useState<ItemDto[]>([]);
  const [orders, setOrders] = useState<WorkOrderDto[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [finishedItemId, setFinishedItemId] = useState<number | null>(null);
  const [qtyPlanned, setQtyPlanned] = useState<string>("1");
  const [orderDate, setOrderDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [memo, setMemo] = useState<string>("");

  const load = async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const [itemData, woData] = await Promise.all([
        apiFetch<ItemDto[]>("/api/v1/inventory/items", { method: "GET", token: accessToken }),
        apiFetch<WorkOrderDto[]>("/api/v1/manufacturing/work-orders?limit=50", { method: "GET", token: accessToken }),
      ]);
      setItems(itemData);
      setOrders(woData);
      if (itemData.length > 0 && finishedItemId == null) setFinishedItemId(itemData[0].id);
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

  const itemIds = useMemo(() => items.map((i) => i.id), [items]);

  const create = async () => {
    if (!accessToken) return;
    if (!finishedItemId) return;
    setError(null);
    try {
      await apiFetch<any>("/api/v1/manufacturing/work-orders", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          finishedItemId,
          qtyPlanned: Number(qtyPlanned),
          orderDate,
          memo: memo || undefined,
        }),
      });
      setMemo("");
      setQtyPlanned("1");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create work order failed");
    }
  };

  const start = async (id: number) => {
    if (!accessToken) return;
    setError(null);
    try {
      await apiFetch<any>(`/api/v1/manufacturing/work-orders/${id}/start`, {
        method: "POST",
        token: accessToken,
        body: "{}",
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Start failed");
    }
  };

  const complete = async (id: number) => {
    if (!accessToken) return;
    setError(null);
    try {
      await apiFetch<any>(`/api/v1/manufacturing/work-orders/${id}/complete`, {
        method: "POST",
        token: accessToken,
        body: "{}",
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Complete failed");
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Work Orders</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <h3>Create work order</h3>
      <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: 8, alignItems: "center" }}>
        <label>Finished Item</label>
        <select
          value={selectValueForIds(finishedItemId, itemIds)}
          onChange={(e) => setFinishedItemId(Number(e.target.value))}
        >
          {items.map((i) => (
            <option key={i.id} value={i.id}>
              {i.sku} - {i.name}
            </option>
          ))}
        </select>
        <label>Qty Planned</label>
        <input value={qtyPlanned} onChange={(e) => setQtyPlanned(e.target.value)} />
        <label>Order Date</label>
        <input value={orderDate} onChange={(e) => setOrderDate(e.target.value)} />
        <label>Memo</label>
        <input value={memo} onChange={(e) => setMemo(e.target.value)} />
      </div>
      <div style={{ marginTop: 16 }}>
        <button type="button" disabled={!finishedItemId || loading} onClick={create}>
          Create
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Orders list</h3>
      {loading ? <p>Loading...</p> : null}
      {orders.length === 0 ? (
        <p>No work orders yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>ID</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Finished</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Status</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>Qty</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td style={{ padding: "6px 0" }}>{o.id}</td>
                <td style={{ padding: "6px 0" }}>
                  {o.finishedSku} - {o.finishedName}
                </td>
                <td style={{ padding: "6px 0" }}>{o.status}</td>
                <td style={{ padding: "6px 0", textAlign: "right" }}>
                  {o.qtyPlanned}
                  {o.qtyCompleted != null ? ` (done: ${o.qtyCompleted})` : ""}
                </td>
                <td style={{ padding: "6px 0" }}>
                  {o.status === "PLANNED" ? (
                    <button type="button" onClick={() => start(o.id)}>
                      Start
                    </button>
                  ) : o.status === "IN_PROGRESS" ? (
                    <button type="button" onClick={() => complete(o.id)}>
                      Complete
                    </button>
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

