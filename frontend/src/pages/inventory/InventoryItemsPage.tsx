import { useEffect, useState } from "react";

import { apiFetch } from "../../lib/api";
import { useAuth } from "../../auth/useAuth";

type ItemDto = {
  id: number;
  companyId: number;
  sku: string;
  name: string;
  category: string | null;
  uomId: number;
  uomCode?: string;
  costMethod: string;
};

export function InventoryItemsPage() {
  const { accessToken } = useAuth();
  const [items, setItems] = useState<ItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [uomCode, setUomCode] = useState("EA");
  const [costMethod, setCostMethod] = useState("STANDARD");

  const load = async () => {
    if (!accessToken) return;
    setError(null);
    setLoading(true);
    try {
      const data = await apiFetch<ItemDto[]>("/api/v1/inventory/items", { method: "GET", token: accessToken });
      setItems(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!accessToken) return;
    load().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const onCreate = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      const created = await apiFetch<ItemDto>("/api/v1/inventory/items", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          sku,
          name,
          category: category || undefined,
          uomCode,
          costMethod,
        }),
      });
      setItems((prev) => [created, ...prev].sort((a, b) => a.sku.localeCompare(b.sku)));
      setSku("");
      setName("");
      setCategory("");
      setUomCode("EA");
      setCostMethod("STANDARD");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Items</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <h3>Create item</h3>
      <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 8, alignItems: "center" }}>
        <label>SKU</label>
        <input value={sku} onChange={(e) => setSku(e.target.value)} />

        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} />

        <label>Category</label>
        <input value={category} onChange={(e) => setCategory(e.target.value)} />

        <label>UOM Code</label>
        <input value={uomCode} onChange={(e) => setUomCode(e.target.value)} />

        <label>Cost Method</label>
        <input value={costMethod} onChange={(e) => setCostMethod(e.target.value)} />
      </div>

      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={onCreate} disabled={!sku || !name}>
          Add
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Existing items</h3>
      {loading ? (
        <p>Loading...</p>
      ) : items.length === 0 ? (
        <p>No items yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>SKU</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Name</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>UOM</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Cost Method</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td style={{ padding: "6px 0" }}>{i.sku}</td>
                <td style={{ padding: "6px 0" }}>{i.name}</td>
                <td style={{ padding: "6px 0" }}>{i.uomCode ?? i.uomId}</td>
                <td style={{ padding: "6px 0" }}>{i.costMethod}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

