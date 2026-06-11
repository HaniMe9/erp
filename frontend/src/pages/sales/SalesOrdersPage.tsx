import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";
import { useAuth } from "../../auth/useAuth";

type CustomerDto = { id: number; name: string };
type ItemDto = { id: number; sku: string; name: string };
type SalesOrderDto = {
  id: number;
  companyId: number;
  customerId: number;
  customerName: string;
  status: string;
  totalAmount: number;
  orderDate: string;
  memo: string | null;
  lines: { id: number; orderId: number; itemId: number; itemSku?: string; qty: number; price: number; lineTotal: number }[];
};

type LineDraft = { itemId: number; qty: string; price: string };

export function SalesOrdersPage() {
  const { accessToken } = useAuth();

  const [customers, setCustomers] = useState<CustomerDto[]>([]);
  const [items, setItems] = useState<ItemDto[]>([]);
  const [orders, setOrders] = useState<SalesOrderDto[]>([]);

  const [error, setError] = useState<string | null>(null);

  const [customerId, setCustomerId] = useState<number | null>(null);
  const [orderDate, setOrderDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [memo, setMemo] = useState<string>("");
  const [lines, setLines] = useState<LineDraft[]>([
    { itemId: 0, qty: "", price: "" },
    { itemId: 0, qty: "", price: "" },
  ]);

  const loadCustomers = async () => {
    if (!accessToken) return;
    const data = await apiFetch<CustomerDto[]>("/api/v1/sales/customers", { method: "GET", token: accessToken });
    setCustomers(data);
    if (data.length > 0) setCustomerId(data[0].id);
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
    const data = await apiFetch<SalesOrderDto[]>("/api/v1/sales/orders?limit=50", { method: "GET", token: accessToken });
    setOrders(data);
  };

  useEffect(() => {
    if (!accessToken) return;
    setError(null);
    Promise.all([loadCustomers(), loadItems()])
      .then(() => loadOrders())
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load sales page"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const customerOptions = useMemo(() => customers, [customers]);
  const itemOptions = useMemo(() => items, [items]);
  const customerIds = useMemo(() => customerOptions.map((c) => c.id), [customerOptions]);
  const itemIds = useMemo(() => itemOptions.map((i) => i.id), [itemOptions]);

  const addLine = () => {
    const firstItem = itemOptions[0]?.id ?? 0;
    setLines((prev) => [...prev, { itemId: firstItem, qty: "", price: "" }]);
  };

  const updateLine = (idx: number, patch: Partial<LineDraft>) => {
    setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
  };

  const onCreateOrder = async () => {
    if (!accessToken) return;
    if (!customerId) return;
    setError(null);
    try {
      const payload = {
        customerId,
        orderDate,
        memo: memo || undefined,
        lines: lines
          .filter((l) => l.itemId && (l.qty !== "" || l.price !== ""))
          .map((l) => ({
            itemId: Number(l.itemId),
            qty: Number(l.qty || 0),
            price: Number(l.price || 0),
          })),
      };
      await apiFetch<any>("/api/v1/sales/orders", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify(payload),
      });
      setMemo("");
      setLines([
        { itemId: itemOptions[0]?.id ?? 0, qty: "", price: "" },
        { itemId: itemOptions[0]?.id ?? 0, qty: "", price: "" },
      ]);
      await loadOrders();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create order failed");
    }
  };

  const transition = async (orderId: number, action: "confirm" | "fulfill" | "invoice") => {
    if (!accessToken) return;
    setError(null);
    const url = `/api/v1/sales/orders/${orderId}/${action}`;
    try {
      await apiFetch<any>(url, { method: "POST", token: accessToken, body: JSON.stringify({}) });
      await loadOrders();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Transition failed");
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Sales Orders</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <h3>Create order</h3>
      <div style={{ display: "grid", gridTemplateColumns: "170px 1fr", gap: 8, alignItems: "center" }}>
        <label htmlFor="salesCustomer">Customer</label>
        <select
          id="salesCustomer"
          aria-label="Customer"
          value={selectValueForIds(customerId, customerIds)}
          onChange={(e) => setCustomerId(Number(e.target.value))}
        >
          {customerOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <label htmlFor="salesOrderDate">Order Date</label>
        <input
          id="salesOrderDate"
          type="date"
          value={orderDate}
          onChange={(e) => setOrderDate(e.target.value)}
        />

        <label htmlFor="salesMemo">Memo</label>
        <input
          id="salesMemo"
          placeholder="Optional memo"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
        />
      </div>

      <div style={{ marginTop: 16 }}>
        <h4>Lines</h4>
        {lines.map((l, idx) => (
          <div
            key={idx}
            style={{ display: "grid", gridTemplateColumns: "260px 1fr 1fr 80px", gap: 8, alignItems: "center", marginBottom: 8 }}
          >
            <select
              aria-label={`Order line item ${idx + 1}`}
              value={selectValueForIds(l.itemId, itemIds)}
              onChange={(e) => updateLine(idx, { itemId: Number(e.target.value) })}
            >
              {itemOptions.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.sku} - {i.name}
                </option>
              ))}
            </select>
            <input placeholder="Qty" value={l.qty} onChange={(e) => updateLine(idx, { qty: e.target.value })} />
            <input placeholder="Price" value={l.price} onChange={(e) => updateLine(idx, { price: e.target.value })} />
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
        <button type="button" disabled={!customerId} onClick={onCreateOrder}>
          Create order
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Orders list</h3>
      {orders.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Order</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Customer</th>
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
                <td style={{ padding: "6px 0" }}>{o.customerName}</td>
                <td style={{ padding: "6px 0" }}>{o.status}</td>
                <td style={{ padding: "6px 0", textAlign: "right" }}>{o.totalAmount.toFixed(2)}</td>
                <td style={{ padding: "6px 0" }}>
                  {o.status === "DRAFT" ? (
                    <button type="button" onClick={() => transition(o.id, "confirm")}>
                      Confirm
                    </button>
                  ) : o.status === "CONFIRMED" ? (
                    <button type="button" onClick={() => transition(o.id, "fulfill")}>
                      Fulfill
                    </button>
                  ) : o.status === "FULFILLED" ? (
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

