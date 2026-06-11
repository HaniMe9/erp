import { useEffect, useState } from "react";

import { apiFetch } from "../../lib/api";
import { useAuth } from "../../auth/useAuth";

type WarehouseDto = {
  id: number;
  companyId: number;
  name: string;
  location: string | null;
};

export function WarehousesPage() {
  const { accessToken } = useAuth();
  const [warehouses, setWarehouses] = useState<WarehouseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");

  const load = async () => {
    if (!accessToken) return;
    setError(null);
    setLoading(true);
    try {
      const data = await apiFetch<WarehouseDto[]>("/api/v1/inventory/warehouses", { method: "GET", token: accessToken });
      setWarehouses(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load warehouses");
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
      const created = await apiFetch<WarehouseDto>("/api/v1/inventory/warehouses", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({ name, location: location || undefined }),
      });
      setWarehouses((prev) => [created, ...prev].sort((a, b) => a.name.localeCompare(b.name)));
      setName("");
      setLocation("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Warehouses</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <h3>Create warehouse</h3>
      <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 8, alignItems: "center" }}>
        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} />

        <label>Location</label>
        <input value={location} onChange={(e) => setLocation(e.target.value)} />
      </div>

      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={onCreate} disabled={!name}>
          Add
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Existing warehouses</h3>
      {loading ? (
        <p>Loading...</p>
      ) : warehouses.length === 0 ? (
        <p>No warehouses yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Name</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Location</th>
            </tr>
          </thead>
          <tbody>
            {warehouses.map((w) => (
              <tr key={w.id}>
                <td style={{ padding: "6px 0" }}>{w.name}</td>
                <td style={{ padding: "6px 0" }}>{w.location ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

