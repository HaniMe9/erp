import { useEffect, useState } from "react";
import { apiFetch } from "../../lib/api";
import { useAuth } from "../../auth/useAuth";

type LeadDto = {
  id: number;
  companyId: number;
  name: string;
  email: string | null;
  phone: string | null;
  status: string;
  source: string | null;
};

export function LeadsPage() {
  const { accessToken } = useAuth();

  const [leads, setLeads] = useState<LeadDto[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [source, setSource] = useState("");

  const load = async () => {
    if (!accessToken) return;
    setError(null);
    setLoading(true);
    try {
      const data = await apiFetch<LeadDto[]>("/api/v1/sales/leads", { method: "GET", token: accessToken });
      setLeads(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load leads");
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
      await apiFetch<any>("/api/v1/sales/leads", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          name,
          email: email || undefined,
          phone: phone || undefined,
          source: source || undefined,
        }),
      });
      setName("");
      setEmail("");
      setPhone("");
      setSource("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create lead failed");
    }
  };

  const onConvert = async (leadId: number) => {
    if (!accessToken) return;
    setError(null);
    try {
      await apiFetch<any>(`/api/v1/sales/leads/${leadId}/convert`, {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({}),
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Convert failed");
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Leads</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <h3>Create lead</h3>
      <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 8, alignItems: "center" }}>
        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} />
        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} />
        <label>Phone</label>
        <input value={phone} onChange={(e) => setPhone(e.target.value)} />
        <label>Source</label>
        <input value={source} onChange={(e) => setSource(e.target.value)} />
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={onCreate} disabled={!name}>
          Add lead
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Leads list</h3>
      {loading ? (
        <p>Loading...</p>
      ) : leads.length === 0 ? (
        <p>No leads yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Name</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Email</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Phone</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Status</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => (
              <tr key={l.id}>
                <td style={{ padding: "6px 0" }}>{l.name}</td>
                <td style={{ padding: "6px 0" }}>{l.email ?? "-"}</td>
                <td style={{ padding: "6px 0" }}>{l.phone ?? "-"}</td>
                <td style={{ padding: "6px 0" }}>{l.status}</td>
                <td style={{ padding: "6px 0" }}>
                  {l.status === "CONVERTED" ? (
                    <span>-</span>
                  ) : (
                    <button type="button" onClick={() => onConvert(l.id)}>
                      Convert to customer
                    </button>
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

