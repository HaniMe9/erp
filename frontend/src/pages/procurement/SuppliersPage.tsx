import { useEffect, useState } from "react";

import { apiFetch } from "../../lib/api";
import { useAuth } from "../../auth/useAuth";

type SupplierDto = {
  id: number;
  companyId: number;
  name: string;
  email: string | null;
  phone: string | null;
};

export function SuppliersPage() {
  const { accessToken } = useAuth();
  const [suppliers, setSuppliers] = useState<SupplierDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const load = async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<SupplierDto[]>("/api/v1/procurement/suppliers", { method: "GET", token: accessToken });
      setSuppliers(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load suppliers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!accessToken) return;
    load().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const create = async () => {
    if (!accessToken) return;
    setError(null);
    setLoading(true);
    try {
      await apiFetch<SupplierDto>("/api/v1/procurement/suppliers", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          name,
          email: email || undefined,
          phone: phone || undefined,
        }),
      });
      setName("");
      setEmail("");
      setPhone("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Suppliers</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <h3>Create supplier</h3>
      <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 8, alignItems: "center" }}>
        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} />
        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} />
        <label>Phone</label>
        <input value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={create} disabled={!name || loading}>
          Add
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Supplier list</h3>
      {loading ? (
        <p>Loading...</p>
      ) : suppliers.length === 0 ? (
        <p>No suppliers yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Name</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Email</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Phone</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((s) => (
              <tr key={s.id}>
                <td style={{ padding: "6px 0" }}>{s.name}</td>
                <td style={{ padding: "6px 0" }}>{s.email ?? "-"}</td>
                <td style={{ padding: "6px 0" }}>{s.phone ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

