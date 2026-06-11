import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";
import { useAuth } from "../../auth/useAuth";

type SupplierDto = { id: number; name: string };
type ItemDto = { id: number; sku: string; name: string };
type PurchaseOrderDto = {
  id: number;
  supplierId: number;
  supplierName: string;
  status: string;
  totalAmount: number;
  orderDate: string;
  memo: string | null;
  lines: { id: number; itemId: number; itemSku?: string; qty: number; unitPrice: number; lineTotal: number }[];
};

type LineDraft = { itemId: number; qty: string; unitPrice: string };

export function PurchaseOrdersPage() {
  const { accessToken } = useAuth();

  const [suppliers, setSuppliers] = useState<SupplierDto[]>([]);
  const [items, setItems] = useState<ItemDto[]>([]);
  const [orders, setOrders] = useState<PurchaseOrderDto[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [supplierId, setSupplierId] = useState<number | null>(null);
  const [orderDate, setOrderDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [memo, setMemo] = useState<string>("");
  const [lines, setLines] = useState<LineDraft[]>([
    { itemId: 0, qty: "", unitPrice: "" },
    { itemId: 0, qty: "", unitPrice: "" },
  ]);

  const loadSuppliers = async () => {
    if (!accessToken) return;
    const data = await apiFetch<SupplierDto[]>("/api/v1/procurement/suppliers", { method: "GET", token: accessToken });
    setSuppliers(data.map((s) => ({ id: s.id, name: s.name })));
    if (data.length > 0 && supplierId == null) setSupplierId(data[0].id);
  };

  const loadItems = async () => {
    if (!accessToken) return;
    const data = await apiFetch<ItemDto[]>("/api/v1/inventory/items", { method: "GET", token: accessToken });
    setItems(data);
    if (data.length > 0) {
      const firstId = data[0].id;
      setLines((prev) => prev.map((l) => ({ ...l, itemId: l.itemId || firstId })));
    }
  };

  const loadOrders = async () => {
    if (!accessToken) return;
    const data = await apiFetch<PurchaseOrderDto[]>("/api/v1/procurement/purchase-orders?limit=50", {
      method: "GET",
      token: accessToken,
    });
    setOrders(data);
  };

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([loadSuppliers(), loadItems()]);
      await loadOrders();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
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
  const supplierIds = useMemo(() => suppliers.map((s) => s.id), [suppliers]);
  const itemIds = useMemo(() => itemOptions.map((o) => o.id), [itemOptions]);

  const addLine = () => {
    const firstId = items[0]?.id ?? 0;
    setLines((prev) => [...prev, { itemId: firstId, qty: "", unitPrice: "" }]);
  };

  const updateLine = (idx: number, patch: Partial<LineDraft>) => {
    setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
  };

  const create = async () => {
    if (!accessToken) return;
    if (!supplierId) return;
    setError(null);
    try {
      const payload = {
        supplierId,
        orderDate,
        memo: memo || undefined,
        lines: lines
          .filter((l) => l.itemId && (l.qty !== "" || l.unitPrice !== ""))
          .map((l) => ({
            itemId: Number(l.itemId),
            qty: Number(l.qty || 0),
            unitPrice: Number(l.unitPrice || 0),
          })),
      };

      if (payload.lines.length === 0) throw new Error("Add at least one line");
      await apiFetch<any>("/api/v1/procurement/purchase-orders", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify(payload),
      });
      setMemo("");
      setLines([
        { itemId: items[0]?.id ?? 0, qty: "", unitPrice: "" },
        { itemId: items[0]?.id ?? 0, qty: "", unitPrice: "" },
      ]);
      await loadOrders();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    }
  };

  const transition = async (orderId: number, action: "send" | "receive" | "invoice") => {
    if (!accessToken) return;
    setError(null);
    try {
      await apiFetch<any>(`/api/v1/procurement/purchase-orders/${orderId}/${action}`, {
        method: "POST",
        token: accessToken,
        body: "{}",
      });
      await loadOrders();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed");
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Purchase Orders</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <h3>Create PO</h3>
      <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: 8, alignItems: "center" }}>
        <label>Supplier</label>
        <select
          value={selectValueForIds(supplierId, supplierIds)}
          onChange={(e) => setSupplierId(Number(e.target.value))}
        >
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <label>Order Date</label>
        <input value={orderDate} onChange={(e) => setOrderDate(e.target.value)} />

        <label>Memo</label>
        <input value={memo} onChange={(e) => setMemo(e.target.value)} />
      </div>

      <div style={{ marginTop: 16 }}>
        <h4>Lines</h4>
        {lines.map((l, idx) => (
          <div
            key={idx}
            style={{ display: "grid", gridTemplateColumns: "260px 1fr 1fr 80px", gap: 8, alignItems: "center", marginBottom: 8 }}
          >
            <select
              value={selectValueForIds(l.itemId, itemIds)}
              onChange={(e) => updateLine(idx, { itemId: Number(e.target.value) })}
            >
              {itemOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            <input placeholder="Qty" value={l.qty} onChange={(e) => updateLine(idx, { qty: e.target.value })} />
            <input placeholder="Unit Price" value={l.unitPrice} onChange={(e) => updateLine(idx, { unitPrice: e.target.value })} />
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
        <button type="button" disabled={loading || !supplierId} onClick={create}>
          Create PO
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Orders list</h3>
      {loading ? <p>Loading...</p> : null}
      {orders.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>PO</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Supplier</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Status</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>Total</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td style={{ padding: "6px 0" }}>
                  #{o.id} ({o.orderDate})
                </td>
                <td style={{ padding: "6px 0" }}>{o.supplierName}</td>
                <td style={{ padding: "6px 0" }}>{o.status}</td>
                <td style={{ padding: "6px 0", textAlign: "right" }}>{o.totalAmount.toFixed(2)}</td>
                <td style={{ padding: "6px 0" }}>
                  {o.status === "DRAFT" ? (
                    <button type="button" onClick={() => transition(o.id, "send")}>
                      Send
                    </button>
                  ) : o.status === "SENT" ? (
                    <button type="button" onClick={() => transition(o.id, "receive")}>
                      Receive
                    </button>
                  ) : o.status === "RECEIVED" ? (
                    <button type="button" onClick={() => transition(o.id, "invoice")}>
                      Invoice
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

