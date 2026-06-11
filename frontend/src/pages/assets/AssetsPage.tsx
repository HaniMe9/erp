import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";
import { useAuth } from "../../auth/useAuth";

type AssetDto = {
  id: number;
  assetCode: string;
  name: string;
  category: string | null;
  status: string;
  acquisitionDate: string | null;
  costValue: number;
  salvageValue: number;
  usefulLifeMonths: number;
  depreciationStartDate: string | null;
};

type DepreciationEntryDto = {
  id: number;
  assetId: number;
  periodStartDate: string;
  periodEndDate: string;
  depreciationAmount: number;
};

type MaintenanceScheduleDto = {
  id: number;
  assetId: number;
  scheduledDate: string;
  notes: string | null;
  status: string;
};

export function AssetsPage() {
  const { accessToken } = useAuth();

  const [assets, setAssets] = useState<AssetDto[]>([]);
  const [selectedAssetId, setSelectedAssetId] = useState<number | null>(null);

  const [depreciations, setDepreciations] = useState<DepreciationEntryDto[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceScheduleDto[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [assetCode, setAssetCode] = useState("");
  const [assetName, setAssetName] = useState("");
  const [category, setCategory] = useState("");
  const [acquisitionDate, setAcquisitionDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [costValue, setCostValue] = useState("10000");
  const [salvageValue, setSalvageValue] = useState("0");
  const [usefulLifeMonths, setUsefulLifeMonths] = useState("60");
  const [depreciationStartDate, setDepreciationStartDate] = useState<string>(() => new Date().toISOString().slice(0, 10));

  const [depreciateAsOfDate, setDepreciateAsOfDate] = useState<string>(() => new Date().toISOString().slice(0, 10));

  const [maintenanceDate, setMaintenanceDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [maintenanceNotes, setMaintenanceNotes] = useState<string>("");

  const loadAssets = async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<AssetDto[]>("/api/v1/assets/assets", { method: "GET", token: accessToken });
      setAssets(data);
      if (data.length > 0 && selectedAssetId == null) setSelectedAssetId(data[0].id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load assets");
    } finally {
      setLoading(false);
    }
  };

  const loadAssetDetails = async (assetId: number) => {
    if (!accessToken) return;
    const [dep, maint] = await Promise.all([
      apiFetch<DepreciationEntryDto[]>(`/api/v1/assets/assets/${assetId}/depreciation-entries`, {
        method: "GET",
        token: accessToken,
      }),
      apiFetch<MaintenanceScheduleDto[]>(`/api/v1/assets/assets/${assetId}/maintenance`, {
        method: "GET",
        token: accessToken,
      }),
    ]);
    setDepreciations(dep);
    setMaintenance(maint);
  };

  useEffect(() => {
    if (!accessToken) return;
    loadAssets().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;
    if (!selectedAssetId) return;
    loadAssetDetails(selectedAssetId).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAssetId, accessToken]);

  const assetOptions = useMemo(
    () => assets.map((a) => ({ id: a.id, label: `${a.assetCode} - ${a.name}` })),
    [assets],
  );
  const assetIds = useMemo(() => assetOptions.map((o) => o.id), [assetOptions]);

  const createAsset = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      const created = await apiFetch<any>("/api/v1/assets/assets", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          assetCode,
          name: assetName,
          category: category || undefined,
          acquisitionDate,
          costValue: Number(costValue),
          salvageValue: Number(salvageValue),
          usefulLifeMonths: Number(usefulLifeMonths),
          depreciationStartDate,
        }),
      });
      setAssetCode("");
      setAssetName("");
      setCategory("");
      await loadAssets();
      setSelectedAssetId(created.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create asset failed");
    }
  };

  const runDepreciation = async () => {
    if (!accessToken) return;
    if (!selectedAssetId) return;
    setError(null);
    try {
      await apiFetch<any>(`/api/v1/assets/assets/${selectedAssetId}/depreciate`, {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({ asOfDate: depreciateAsOfDate }),
      });
      await loadAssetDetails(selectedAssetId);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Depreciate failed");
    }
  };

  const addMaintenance = async () => {
    if (!accessToken) return;
    if (!selectedAssetId) return;
    setError(null);
    try {
      await apiFetch<any>(`/api/v1/assets/assets/${selectedAssetId}/maintenance`, {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({ scheduledDate: maintenanceDate, notes: maintenanceNotes || undefined }),
      });
      await loadAssetDetails(selectedAssetId);
      setMaintenanceNotes("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Maintenance failed");
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Assets</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}
      {loading ? <p>Loading...</p> : null}

      <h3>Create asset</h3>
      <div style={{ display: "grid", gridTemplateColumns: "170px 1fr", gap: 8, alignItems: "center" }}>
        <label>Asset Code</label>
        <input value={assetCode} onChange={(e) => setAssetCode(e.target.value)} />
        <label>Name</label>
        <input value={assetName} onChange={(e) => setAssetName(e.target.value)} />
        <label>Category</label>
        <input value={category} onChange={(e) => setCategory(e.target.value)} />
        <label>Acquisition Date</label>
        <input value={acquisitionDate} onChange={(e) => setAcquisitionDate(e.target.value)} />
        <label>Cost Value</label>
        <input value={costValue} onChange={(e) => setCostValue(e.target.value)} />
        <label>Salvage Value</label>
        <input value={salvageValue} onChange={(e) => setSalvageValue(e.target.value)} />
        <label>Useful Life (months)</label>
        <input value={usefulLifeMonths} onChange={(e) => setUsefulLifeMonths(e.target.value)} />
        <label>Depreciation Start</label>
        <input value={depreciationStartDate} onChange={(e) => setDepreciationStartDate(e.target.value)} />
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={createAsset} disabled={!assetCode || !assetName || loading}>
          Create asset
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Asset list</h3>
      <select
        value={selectValueForIds(selectedAssetId, assetIds)}
        onChange={(e) => setSelectedAssetId(Number(e.target.value))}
      >
        {assetOptions.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>

      <h3 style={{ marginTop: 24 }}>Depreciation</h3>
      <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <label>As-of Date</label>
        <input value={depreciateAsOfDate} onChange={(e) => setDepreciateAsOfDate(e.target.value)} />
      </div>
      <button type="button" onClick={runDepreciation} disabled={!selectedAssetId}>
        Run depreciation
      </button>

      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 16 }}>
        <thead>
          <tr>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Period</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {depreciations.map((d) => (
            <tr key={d.id}>
              <td style={{ padding: "6px 0" }}>
                {d.periodStartDate} → {d.periodEndDate}
              </td>
              <td style={{ padding: "6px 0", textAlign: "right" }}>{d.depreciationAmount.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 style={{ marginTop: 24 }}>Maintenance</h3>
      <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 8, alignItems: "center" }}>
        <label>Scheduled Date</label>
        <input value={maintenanceDate} onChange={(e) => setMaintenanceDate(e.target.value)} />
        <label>Notes</label>
        <input value={maintenanceNotes} onChange={(e) => setMaintenanceNotes(e.target.value)} />
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={addMaintenance} disabled={!selectedAssetId}>
          Add maintenance
        </button>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 16 }}>
        <thead>
          <tr>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Date</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Notes</th>
          </tr>
        </thead>
        <tbody>
          {maintenance.map((m) => (
            <tr key={m.id}>
              <td style={{ padding: "6px 0" }}>{m.scheduledDate}</td>
              <td style={{ padding: "6px 0" }}>{m.notes ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

