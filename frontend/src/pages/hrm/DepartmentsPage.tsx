import { useEffect, useState } from "react";

import { apiFetch } from "../../lib/api";
import { useAuth } from "../../auth/useAuth";
import { HrmNav } from "../../components/HrmNav";

type DepartmentDto = { id: number; name: string };

export function DepartmentsPage() {
  const { accessToken } = useAuth();
  const [departments, setDepartments] = useState<DepartmentDto[]>([]);
  const [name, setName] = useState("");
  const [bulkNames, setBulkNames] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [creatingBulk, setCreatingBulk] = useState(false);

  const commonDepartments = [
    "Human Resources",
    "Finance",
    "Accounting",
    "Sales",
    "Marketing",
    "Procurement",
    "Inventory",
    "Warehouse",
    "Operations",
    "Production",
    "Manufacturing",
    "Quality Assurance",
    "IT",
    "Customer Support",
    "Administration",
    "Logistics",
    "Research & Development",
    "Legal",
  ] as const;

  const load = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      const data = await apiFetch<DepartmentDto[]>("/api/v1/hrm/departments", { method: "GET", token: accessToken });
      setDepartments(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load departments");
    }
  };

  const createOne = async (deptName: string) => {
    if (!accessToken) return;
    await apiFetch<DepartmentDto>("/api/v1/hrm/departments", {
      method: "POST",
      token: accessToken,
      body: JSON.stringify({ name: deptName }),
    });
  };

  useEffect(() => {
    load().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const create = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      await createOne(name);
      setName("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    }
  };

  const quickAddCommon = async () => {
    if (!accessToken) return;
    setError(null);
    setCreatingBulk(true);
    try {
      const existing = new Set(departments.map((d) => d.name.trim().toLowerCase()));
      for (const deptName of commonDepartments) {
        const key = deptName.trim().toLowerCase();
        if (existing.has(key)) continue;
        await createOne(deptName);
      }
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add departments");
    } finally {
      setCreatingBulk(false);
    }
  };

  const addBulkFromText = async () => {
    if (!accessToken) return;
    const names = bulkNames
      .split(/[\n,]/g)
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length === 0) return;

    setError(null);
    setCreatingBulk(true);
    try {
      const existing = new Set(departments.map((d) => d.name.trim().toLowerCase()));
      for (const deptName of names) {
        const key = deptName.trim().toLowerCase();
        if (existing.has(key)) continue;
        await createOne(deptName);
      }
      setBulkNames("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add departments");
    } finally {
      setCreatingBulk(false);
    }
  };

  return (
    <div className="departments-page">
      <h1 className="departments-title">Departments</h1>
      <HrmNav />
      {error ? <p className="departments-error">{error}</p> : null}
      <div className="departments-add-row">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Department name" />
        <button type="button" onClick={create} disabled={!name}>
          Add
        </button>
      </div>

      <div className="departments-quick-row">
        <button type="button" onClick={quickAddCommon} disabled={creatingBulk || !accessToken}>
          {creatingBulk ? "Adding..." : "Quick add common departments"}
        </button>
        <span className="form-hint departments-hint-inline">Adds a standard set (skips existing).</span>
      </div>

      <div className="departments-bulk">
        <textarea
          value={bulkNames}
          onChange={(e) => setBulkNames(e.target.value)}
          placeholder={"Bulk add: paste names separated by comma or new line\nExample:\nHR\nFinance\nIT"}
          rows={4}
          className="departments-bulk-textarea"
        />
        <div className="departments-bulk-actions">
          <button type="button" onClick={addBulkFromText} disabled={creatingBulk || !bulkNames.trim() || !accessToken}>
            {creatingBulk ? "Adding..." : "Add list"}
          </button>
          <span className="form-hint departments-hint-inline">Tip: use comma or Enter.</span>
        </div>
      </div>

      {departments.length === 0 ? (
        <p className="form-hint">No departments yet. Add one above — they will appear in the Employees form.</p>
      ) : (
        <ul className="department-list">
          {departments.map((d) => (
            <li key={d.id}>{d.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

