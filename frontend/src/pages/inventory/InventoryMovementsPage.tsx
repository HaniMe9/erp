import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";
import { useAuth } from "../../auth/useAuth";

type ItemDto = { id: number; sku: string; name: string };
type WarehouseDto = { id: number; name: string; location: string | null };

type MovementDto = {
  id: number;
  itemId: number;
  itemSku: string;
  warehouseId: number;
  warehouseName: string;
  movementType: string;
  qty: number;
  referenceType: string | null;
  referenceId: number | null;
  movementDate: string;
};

export function InventoryMovementsPage() {
  const { accessToken } = useAuth();

  const [items, setItems] = useState<ItemDto[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseDto[]>([]);

  const [movementType, setMovementType] = useState<"RECEIPT" | "ISSUE" | "TRANSFER">("RECEIPT");
  const [itemId, setItemId] = useState<number | null>(null);
  const [warehouseId, setWarehouseId] = useState<number | null>(null);
  const [fromWarehouseId, setFromWarehouseId] = useState<number | null>(null);
  const [toWarehouseId, setToWarehouseId] = useState<number | null>(null);
  const [qty, setQty] = useState<string>("");

  const [movementDate, setMovementDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [referenceType, setReferenceType] = useState<string>("");
  const [referenceId, setReferenceId] = useState<string>("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [movements, setMovements] = useState<MovementDto[]>([]);

  const loadItems = async () => {
    if (!accessToken) return;
    const data = await apiFetch<ItemDto[]>("/api/v1/inventory/items", { method: "GET", token: accessToken });
    setItems(data);
    if (data.length > 0) {
      setItemId(data[0].id);
    }
  };

  const loadWarehouses = async () => {
    if (!accessToken) return;
    const data = await apiFetch<WarehouseDto[]>("/api/v1/inventory/warehouses", { method: "GET", token: accessToken });
    setWarehouses(data);
    if (data.length > 0) {
      setWarehouseId(data[0].id);
      setFromWarehouseId(data[0].id);
      setToWarehouseId(data[0].id);
    }
  };

  const loadMovements = async () => {
    if (!accessToken) return;
    const data = await apiFetch<MovementDto[]>("/api/v1/inventory/movements?limit=50", { method: "GET", token: accessToken });
    setMovements(data);
  };

  useEffect(() => {
    if (!accessToken) return;
    setError(null);
    Promise.all([loadItems(), loadWarehouses()])
      .then(() => loadMovements())
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const itemOptions = useMemo(
    () => items.map((i) => ({ id: i.id, label: `${i.sku} - ${i.name}` })),
    [items],
  );
  const whOptions = useMemo(
    () => warehouses.map((w) => ({ id: w.id, label: `${w.name}${w.location ? ` (${w.location})` : ""}` })),
    [warehouses],
  );
  const itemIds = useMemo(() => itemOptions.map((o) => o.id), [itemOptions]);
  const whIds = useMemo(() => whOptions.map((o) => o.id), [whOptions]);

  const onSubmit = async () => {
    if (!accessToken) return;
    if (!itemId) return;
    setError(null);
    setSubmitting(true);
    try {
      const qtyNum = Number(qty);
      if (!qtyNum || qtyNum <= 0) throw new Error("qty must be > 0");

      const payload: any = {
        movementType,
        itemId,
        qty: qtyNum,
        movementDate,
        referenceType: referenceType || undefined,
        referenceId: referenceId ? Number(referenceId) : undefined,
      };

      if (movementType === "RECEIPT" || movementType === "ISSUE") {
        if (!warehouseId) throw new Error("warehouseId is required");
        payload.warehouseId = warehouseId;
      }
      if (movementType === "TRANSFER") {
        if (!fromWarehouseId || !toWarehouseId) throw new Error("from/to warehouses are required");
        payload.fromWarehouseId = fromWarehouseId;
        payload.toWarehouseId = toWarehouseId;
      }

      await apiFetch<any>("/api/v1/inventory/movements", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify(payload),
      });

      setQty("");
      await loadMovements();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Inventory Movements</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <h3>Create movement</h3>
      <div style={{ display: "grid", gridTemplateColumns: "170px 1fr", gap: 8, alignItems: "center" }}>
        <label>Movement Type</label>
        <select value={movementType} onChange={(e) => setMovementType(e.target.value as any)}>
          <option value="RECEIPT">RECEIPT</option>
          <option value="ISSUE">ISSUE</option>
          <option value="TRANSFER">TRANSFER</option>
        </select>

        <label>Item</label>
        <select value={selectValueForIds(itemId, itemIds)} onChange={(e) => setItemId(Number(e.target.value))}>
          {itemOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>

        {(movementType === "RECEIPT" || movementType === "ISSUE") && (
          <>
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
          </>
        )}

        {movementType === "TRANSFER" && (
          <>
            <label>From Warehouse</label>
            <select
              value={selectValueForIds(fromWarehouseId, whIds)}
              onChange={(e) => setFromWarehouseId(Number(e.target.value))}
            >
              {whOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>

            <label>To Warehouse</label>
            <select
              value={selectValueForIds(toWarehouseId, whIds)}
              onChange={(e) => setToWarehouseId(Number(e.target.value))}
            >
              {whOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </>
        )}

        <label>Qty</label>
        <input value={qty} onChange={(e) => setQty(e.target.value)} placeholder="e.g. 10" />

        <label>Movement Date</label>
        <input value={movementDate} onChange={(e) => setMovementDate(e.target.value)} />

        <label>Reference Type</label>
        <input value={referenceType} onChange={(e) => setReferenceType(e.target.value)} placeholder="e.g. SALES_ORDER" />

        <label>Reference ID</label>
        <input value={referenceId} onChange={(e) => setReferenceId(e.target.value)} placeholder="e.g. 123" />
      </div>

      <div style={{ marginTop: 16 }}>
        <button type="button" onClick={onSubmit} disabled={submitting}>
          {submitting ? "Posting..." : "Post movement"}
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Recent movements</h3>
      {movements.length === 0 ? (
        <p>No movements yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Date</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Type</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Item</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Warehouse</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>Qty</th>
            </tr>
          </thead>
          <tbody>
            {movements.map((m) => (
              <tr key={m.id}>
                <td style={{ padding: "6px 0" }}>{m.movementDate}</td>
                <td style={{ padding: "6px 0" }}>{m.movementType}</td>
                <td style={{ padding: "6px 0" }}>{m.itemSku}</td>
                <td style={{ padding: "6px 0" }}>{m.warehouseName}</td>
                <td style={{ padding: "6px 0", textAlign: "right" }}>{m.qty.toFixed(3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

