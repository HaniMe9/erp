import { useEffect, useMemo, useState } from "react";

import { HrmNav } from "../../components/HrmNav";
import { useAuth } from "../../auth/useAuth";
import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";

type EmployeeDto = { id: number; employeeCode: string; fullName: string };
type ProgramDto = { id: number; title: string; provider: string | null; startDate: string | null; endDate: string | null; status: string };
type EnrollmentDto = {
  id: number;
  programId: number;
  programTitle: string;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  status: string;
  createdAt: string;
};

export function TrainingPage() {
  const { accessToken } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [programs, setPrograms] = useState<ProgramDto[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentDto[]>([]);

  const [programTitle, setProgramTitle] = useState("");
  const [programProvider, setProgramProvider] = useState("");
  const [programStart, setProgramStart] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [programEnd, setProgramEnd] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [programStatus, setProgramStatus] = useState<string>("PLANNED");

  const [selectedProgramId, setSelectedProgramId] = useState<number | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
  const [enrollmentStatus, setEnrollmentStatus] = useState<string>("ENROLLED");

  const load = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      const [emps, progs] = await Promise.all([
        apiFetch<EmployeeDto[]>("/api/v1/hrm/employees", { method: "GET", token: accessToken }),
        apiFetch<ProgramDto[]>("/api/v1/hrm/training/programs", { method: "GET", token: accessToken }),
      ]);
      setEmployees(emps);
      setPrograms(progs);
      if (progs.length > 0 && selectedProgramId == null) setSelectedProgramId(progs[0].id);
      if (progs.length === 0) setSelectedProgramId(null);
      if (emps.length > 0 && selectedEmployeeId == null) setSelectedEmployeeId(emps[0].id);
      if (emps.length === 0) setSelectedEmployeeId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load training data");
    }
  };

  const loadEnrollments = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      const qs = selectedProgramId ? `?programId=${encodeURIComponent(String(selectedProgramId))}` : "";
      const list = await apiFetch<EnrollmentDto[]>(`/api/v1/hrm/training/enrollments${qs}`, { method: "GET", token: accessToken });
      setEnrollments(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load enrollments");
    }
  };

  useEffect(() => {
    load().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  useEffect(() => {
    loadEnrollments().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProgramId, accessToken]);

  const programIds = useMemo(() => programs.map((p) => p.id), [programs]);
  const employeeIds = useMemo(() => employees.map((e) => e.id), [employees]);

  const createProgram = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      const created = await apiFetch<ProgramDto>("/api/v1/hrm/training/programs", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          title: programTitle,
          provider: programProvider || undefined,
          startDate: programStart || undefined,
          endDate: programEnd || undefined,
          status: programStatus,
        }),
      });
      setProgramTitle("");
      setProgramProvider("");
      setPrograms((prev) => [created, ...prev]);
      setSelectedProgramId(created.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create program");
    }
  };

  const upsertEnrollment = async () => {
    if (!accessToken || !selectedProgramId || !selectedEmployeeId) return;
    setError(null);
    try {
      await apiFetch<EnrollmentDto>("/api/v1/hrm/training/enrollments", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          programId: selectedProgramId,
          employeeId: selectedEmployeeId,
          status: enrollmentStatus,
        }),
      });
      await loadEnrollments();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save enrollment");
    }
  };

  return (
    <div className="hrm-overview-page">
      <h1 className="hrm-overview-title">Training</h1>
      <HrmNav />
      {error ? <p className="employees-error">{error}</p> : null}

      <section className="hrm-overview-section">
        <h2>Create training program</h2>
        <div className="employees-create-grid">
          <label htmlFor="tpTitle">Title</label>
          <input id="tpTitle" value={programTitle} onChange={(e) => setProgramTitle(e.target.value)} placeholder="Excel for Finance" />
          <label htmlFor="tpProvider">Provider</label>
          <input id="tpProvider" value={programProvider} onChange={(e) => setProgramProvider(e.target.value)} placeholder="Provider name" />
          <label htmlFor="tpStart">Start</label>
          <input id="tpStart" value={programStart} onChange={(e) => setProgramStart(e.target.value)} />
          <label htmlFor="tpEnd">End</label>
          <input id="tpEnd" value={programEnd} onChange={(e) => setProgramEnd(e.target.value)} />
          <label htmlFor="tpStatus">Status</label>
          <select id="tpStatus" aria-label="Program status" value={programStatus} onChange={(e) => setProgramStatus(e.target.value)}>
            <option value="PLANNED">PLANNED</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
        <div className="employees-create-actions">
          <button type="button" onClick={createProgram} disabled={!programTitle.trim()}>
            Create
          </button>
        </div>
      </section>

      <section className="hrm-overview-section">
        <h2>Enroll employee</h2>
        <div className="employees-create-grid">
          <label htmlFor="enProgram">Program</label>
          {programs.length === 0 ? (
            <select id="enProgram" disabled aria-label="Program" value="">
              <option value="">No programs</option>
            </select>
          ) : (
            <select
              id="enProgram"
              aria-label="Program"
              value={selectValueForIds(selectedProgramId, programIds)}
              onChange={(e) => setSelectedProgramId(Number(e.target.value))}
            >
              {programs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.status})
                </option>
              ))}
            </select>
          )}

          <label htmlFor="enEmployee">Employee</label>
          {employees.length === 0 ? (
            <select id="enEmployee" disabled aria-label="Employee" value="">
              <option value="">No employees</option>
            </select>
          ) : (
            <select
              id="enEmployee"
              aria-label="Employee"
              value={selectValueForIds(selectedEmployeeId, employeeIds)}
              onChange={(e) => setSelectedEmployeeId(Number(e.target.value))}
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.employeeCode} - {e.fullName}
                </option>
              ))}
            </select>
          )}

          <label htmlFor="enStatus">Enrollment status</label>
          <select id="enStatus" aria-label="Enrollment status" value={enrollmentStatus} onChange={(e) => setEnrollmentStatus(e.target.value)}>
            <option value="ENROLLED">ENROLLED</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="DROPPED">DROPPED</option>
          </select>
        </div>
        <div className="employees-create-actions">
          <button type="button" onClick={upsertEnrollment} disabled={!selectedProgramId || !selectedEmployeeId}>
            Save enrollment
          </button>
        </div>

        {enrollments.length === 0 ? (
          <p className="form-hint">No enrollments yet.</p>
        ) : (
          <table className="employees-table">
            <thead>
              <tr>
                <th>Program</th>
                <th>Employee</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((e) => (
                <tr key={e.id}>
                  <td>{e.programTitle}</td>
                  <td>
                    {e.employeeCode} - {e.employeeName}
                  </td>
                  <td>{e.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

