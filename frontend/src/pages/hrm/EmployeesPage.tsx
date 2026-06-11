import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";
import { useAuth } from "../../auth/useAuth";
import { HrmNav } from "../../components/HrmNav";

type DepartmentDto = { id: number; name: string };
type EmployeeDto = {
  id: number;
  employeeCode: string;
  fullName: string;
  email: string | null;
  departmentName?: string | null;
  jobTitle: string | null;
  status: string;
  tin?: string | null;
  pensionId?: string | null;
  residencyStatus?: string | null;
  contractType?: string | null;
  bankName?: string | null;
  bankAccountNumber?: string | null;
  baseSalary?: number;
  taxableAllowances?: number;
  nonTaxableAllowances?: number;
};

export function EmployeesPage() {
  const { accessToken } = useAuth();
  const [departments, setDepartments] = useState<DepartmentDto[]>([]);
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [employeeCode, setEmployeeCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [departmentId, setDepartmentId] = useState<number | null>(null);
  const [tin, setTin] = useState("");
  const [pensionId, setPensionId] = useState("");
  const [residencyStatus, setResidencyStatus] = useState<string>("RESIDENT");
  const [contractType, setContractType] = useState<string>("INDEFINITE");
  const [bankName, setBankName] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [baseSalary, setBaseSalary] = useState<string>("0");
  const [taxableAllowances, setTaxableAllowances] = useState<string>("0");
  const [nonTaxableAllowances, setNonTaxableAllowances] = useState<string>("0");

  const [editEmployeeId, setEditEmployeeId] = useState<number | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [newDepartmentName, setNewDepartmentName] = useState("");
  const [creatingDepartment, setCreatingDepartment] = useState(false);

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
      const [deps, emps] = await Promise.all([
        apiFetch<DepartmentDto[]>("/api/v1/hrm/departments", { method: "GET", token: accessToken }),
        apiFetch<EmployeeDto[]>("/api/v1/hrm/employees", { method: "GET", token: accessToken }),
      ]);
      setDepartments(deps);
      setEmployees(emps);
      if (deps.length > 0 && departmentId == null) setDepartmentId(deps[0].id);
      if (deps.length === 0) setDepartmentId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load departments or employees");
    }
  };

  const createDepartment = async (name: string) => {
    if (!accessToken) return;
    await apiFetch<DepartmentDto>("/api/v1/hrm/departments", {
      method: "POST",
      token: accessToken,
      body: JSON.stringify({ name }),
    });
  };

  useEffect(() => {
    load().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const departmentIds = useMemo(() => departments.map((d) => d.id), [departments]);

  const addDepartmentInline = async () => {
    if (!accessToken) return;
    const name = newDepartmentName.trim();
    if (!name) return;

    setError(null);
    setCreatingDepartment(true);
    try {
      await createDepartment(name);
      setNewDepartmentName("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add department");
    } finally {
      setCreatingDepartment(false);
    }
  };

  const quickAddCommonDepartments = async () => {
    if (!accessToken) return;
    setError(null);
    setCreatingDepartment(true);
    try {
      const existing = new Set(departments.map((d) => d.name.trim().toLowerCase()));
      for (const deptName of commonDepartments) {
        const key = deptName.trim().toLowerCase();
        if (existing.has(key)) continue;
        await createDepartment(deptName);
      }
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add departments");
    } finally {
      setCreatingDepartment(false);
    }
  };

  const create = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      await apiFetch<EmployeeDto>("/api/v1/hrm/employees", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          employeeCode,
          fullName,
          email: email || undefined,
          jobTitle: jobTitle || undefined,
          departmentId: departmentId || undefined,
          tin: tin || undefined,
          pensionId: pensionId || undefined,
          residencyStatus: residencyStatus || undefined,
          contractType: contractType || undefined,
          bankName: bankName || undefined,
          bankAccountNumber: bankAccountNumber || undefined,
          baseSalary: Number(baseSalary || 0),
          taxableAllowances: Number(taxableAllowances || 0),
          nonTaxableAllowances: Number(nonTaxableAllowances || 0),
        }),
      });
      setEmployeeCode("");
      setFullName("");
      setEmail("");
      setJobTitle("");
      setTin("");
      setPensionId("");
      setBankName("");
      setBankAccountNumber("");
      setBaseSalary("0");
      setTaxableAllowances("0");
      setNonTaxableAllowances("0");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    }
  };

  const saveProfile = async () => {
    if (!accessToken || !editEmployeeId) return;
    setError(null);
    setSavingProfile(true);
    try {
      await apiFetch<any>(`/api/v1/hrm/employees/${editEmployeeId}/profile`, {
        method: "PUT",
        token: accessToken,
        body: JSON.stringify({
          tin: tin || undefined,
          pensionId: pensionId || undefined,
          residencyStatus: residencyStatus || undefined,
          contractType: contractType || undefined,
          bankName: bankName || undefined,
          bankAccountNumber: bankAccountNumber || undefined,
          baseSalary: Number(baseSalary || 0),
          taxableAllowances: Number(taxableAllowances || 0),
          nonTaxableAllowances: Number(nonTaxableAllowances || 0),
        }),
      });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const onPickEditEmployee = async (id: number) => {
    if (!accessToken) return;
    setEditEmployeeId(id);
    setError(null);
    try {
      const p = await apiFetch<any>(`/api/v1/hrm/employees/${id}/profile`, { method: "GET", token: accessToken });
      setTin(p.tin ?? "");
      setPensionId(p.pensionId ?? "");
      setResidencyStatus(p.residencyStatus ?? "RESIDENT");
      setContractType(p.contractType ?? "INDEFINITE");
      setBankName(p.bankName ?? "");
      setBankAccountNumber(p.bankAccountNumber ?? "");
      setBaseSalary(String(p.baseSalary ?? 0));
      setTaxableAllowances(String(p.taxableAllowances ?? 0));
      setNonTaxableAllowances(String(p.nonTaxableAllowances ?? 0));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load profile");
    }
  };

  return (
    <div className="employees-page">
      <h1 className="employees-title">Employees</h1>
      <HrmNav />
      {error ? <p className="employees-error">{error}</p> : null}

      <h3>Create employee</h3>
      <div className="employees-create-grid">
        <label htmlFor="empCode">Employee Code</label>
        <input id="empCode" value={employeeCode} onChange={(e) => setEmployeeCode(e.target.value)} />
        <label htmlFor="empFullName">Full Name</label>
        <input id="empFullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        <label htmlFor="empEmail">Email</label>
        <input id="empEmail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="empJobTitle">Job Title</label>
        <input id="empJobTitle" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />

        <label htmlFor="empTin">TIN</label>
        <input id="empTin" value={tin} onChange={(e) => setTin(e.target.value)} placeholder="Tax Identification Number" />

        <label htmlFor="empPensionId">Pension ID</label>
        <input id="empPensionId" value={pensionId} onChange={(e) => setPensionId(e.target.value)} placeholder="POESSA ID" />

        <label htmlFor="empResidency">Residency</label>
        <select id="empResidency" aria-label="Residency" value={residencyStatus} onChange={(e) => setResidencyStatus(e.target.value)}>
          <option value="RESIDENT">RESIDENT</option>
          <option value="NON_RESIDENT">NON_RESIDENT</option>
        </select>

        <label htmlFor="empContractType">Contract type</label>
        <select id="empContractType" aria-label="Contract type" value={contractType} onChange={(e) => setContractType(e.target.value)}>
          <option value="INDEFINITE">INDEFINITE</option>
          <option value="DEFINITE">DEFINITE</option>
          <option value="CASUAL">CASUAL</option>
        </select>

        <label htmlFor="empBankName">Bank name</label>
        <input id="empBankName" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="CBE / Awash / Dashen" />

        <label htmlFor="empBankAcc">Bank account #</label>
        <input id="empBankAcc" value={bankAccountNumber} onChange={(e) => setBankAccountNumber(e.target.value)} placeholder="Account number" />

        <label htmlFor="empBaseSalary">Base salary (ETB)</label>
        <input id="empBaseSalary" type="number" value={baseSalary} onChange={(e) => setBaseSalary(e.target.value)} />

        <label htmlFor="empTaxAllow">Taxable allowances (ETB)</label>
        <input id="empTaxAllow" type="number" value={taxableAllowances} onChange={(e) => setTaxableAllowances(e.target.value)} />

        <label htmlFor="empNonTaxAllow">Non-taxable allowances (ETB)</label>
        <input id="empNonTaxAllow" type="number" value={nonTaxableAllowances} onChange={(e) => setNonTaxableAllowances(e.target.value)} />
        <label htmlFor="employeeDepartment">Department</label>
        {departments.length === 0 ? (
          <>
            <select id="employeeDepartment" disabled aria-label="Department" value="">
              <option value="">No departments yet</option>
            </select>
            <div>
              <p className="form-hint employees-hint-topless">
                Create departments first on <Link to="/hrm/departments">Departments</Link>, or add them here.
              </p>
              <button type="button" onClick={quickAddCommonDepartments} disabled={creatingDepartment || !accessToken}>
                {creatingDepartment ? "Adding..." : "Quick add common departments"}
              </button>
            </div>
          </>
        ) : (
          <div className="employees-dept-box">
            <select
              id="employeeDepartment"
              aria-label="Department"
              value={selectValueForIds(departmentId, departmentIds)}
              onChange={(e) => setDepartmentId(Number(e.target.value))}
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            <div className="employees-dept-actions">
              <input
                value={newDepartmentName}
                onChange={(e) => setNewDepartmentName(e.target.value)}
                placeholder="New department name"
              />
              <button
                type="button"
                onClick={addDepartmentInline}
                disabled={creatingDepartment || !newDepartmentName.trim() || !accessToken}
              >
                {creatingDepartment ? "Adding..." : "Add department"}
              </button>
              <button type="button" onClick={quickAddCommonDepartments} disabled={creatingDepartment || !accessToken}>
                {creatingDepartment ? "Adding..." : "Quick add common"}
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="employees-create-actions">
        <button type="button" onClick={create} disabled={!employeeCode || !fullName}>
          Add
        </button>
      </div>

      <h3 className="employees-list-title">Edit employee payroll/profile</h3>
      <div className="employees-create-grid">
        <label htmlFor="editEmp">Employee</label>
        <select
          id="editEmp"
          aria-label="Employee"
          value={editEmployeeId ?? ""}
          onChange={(e) => onPickEditEmployee(Number(e.target.value))}
        >
          <option value="">Select employee...</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.employeeCode} - {e.fullName}
            </option>
          ))}
        </select>
      </div>
      <div className="employees-create-actions">
        <button type="button" onClick={saveProfile} disabled={!editEmployeeId || savingProfile}>
          {savingProfile ? "Saving..." : "Save profile"}
        </button>
      </div>

      <h3 className="employees-list-title">Employees list</h3>
      <table className="employees-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Department</th>
            <th>Job</th>
            <th>Status</th>
            <th>TIN</th>
            <th>Pension ID</th>
            <th>Base</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((e) => (
            <tr key={e.id}>
              <td>{e.employeeCode}</td>
              <td>{e.fullName}</td>
              <td>{e.departmentName ?? "-"}</td>
              <td>{e.jobTitle ?? "-"}</td>
              <td>{e.status}</td>
              <td>{e.tin ?? "-"}</td>
              <td>{e.pensionId ?? "-"}</td>
              <td>{(e.baseSalary ?? 0).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

