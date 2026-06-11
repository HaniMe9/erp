import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";
import { useAuth } from "../../auth/useAuth";
import { HrmNav } from "../../components/HrmNav";

type EmployeeDto = { id: number; employeeCode: string; fullName: string };
type LeaveDto = {
  id: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  status: string;
};

export function LeaveRequestsPage() {
  const { accessToken } = useAuth();
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [leaves, setLeaves] = useState<LeaveDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [employeeId, setEmployeeId] = useState<number | null>(null);
  const [leaveType, setLeaveType] = useState<string>("ANNUAL");
  const [startDate, setStartDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState<string>("");

  const load = async () => {
    if (!accessToken) return;
    const [emps, reqs] = await Promise.all([
      apiFetch<EmployeeDto[]>("/api/v1/hrm/employees", { method: "GET", token: accessToken }),
      apiFetch<LeaveDto[]>("/api/v1/hrm/leave-requests", { method: "GET", token: accessToken }),
    ]);
    setEmployees(emps);
    setLeaves(reqs);
    if (emps.length > 0 && employeeId == null) setEmployeeId(emps[0].id);
  };

  useEffect(() => {
    load().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const employeeOptions = useMemo(
    () => employees.map((e) => ({ id: e.id, label: `${e.employeeCode} - ${e.fullName}` })),
    [employees],
  );
  const employeeIds = useMemo(() => employeeOptions.map((o) => o.id), [employeeOptions]);

  const create = async () => {
    if (!accessToken || !employeeId) return;
    setError(null);
    try {
      await apiFetch<any>("/api/v1/hrm/leave-requests", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          employeeId,
          leaveType,
          startDate,
          endDate,
          reason: reason || undefined,
        }),
      });
      setReason("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    }
  };

  const approve = async (id: number) => {
    if (!accessToken) return;
    await apiFetch<any>(`/api/v1/hrm/leave-requests/${id}/approve`, { method: "POST", token: accessToken, body: "{}" });
    await load();
  };

  const reject = async (id: number) => {
    if (!accessToken) return;
    await apiFetch<any>(`/api/v1/hrm/leave-requests/${id}/reject`, { method: "POST", token: accessToken, body: "{}" });
    await load();
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Leave Requests</h1>
      <HrmNav />
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <h3>Create request</h3>
      <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 8, alignItems: "center" }}>
        <label htmlFor="leaveEmployee">Employee</label>
        <select
          id="leaveEmployee"
          aria-label="Employee"
          value={selectValueForIds(employeeId, employeeIds)}
          onChange={(e) => setEmployeeId(Number(e.target.value))}
        >
          {employeeOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        <label htmlFor="leaveType">Type</label>
        <select id="leaveType" aria-label="Leave type" value={leaveType} onChange={(e) => setLeaveType(e.target.value)}>
          <option value="ANNUAL">ANNUAL</option>
          <option value="SICK">SICK</option>
          <option value="UNPAID">UNPAID</option>
          <option value="OTHER">OTHER</option>
        </select>
        <label htmlFor="leaveStart">Start</label>
        <input id="leaveStart" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <label htmlFor="leaveEnd">End</label>
        <input id="leaveEnd" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        <label htmlFor="leaveReason">Reason</label>
        <input id="leaveReason" value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={create} disabled={!employeeId}>
          Submit
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Requests</h3>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Employee</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Type</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Dates</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Status</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {leaves.map((l) => (
            <tr key={l.id}>
              <td style={{ padding: "6px 0" }}>
                {l.employeeCode} - {l.employeeName}
              </td>
              <td style={{ padding: "6px 0" }}>{l.leaveType}</td>
              <td style={{ padding: "6px 0" }}>
                {l.startDate} → {l.endDate}
              </td>
              <td style={{ padding: "6px 0" }}>{l.status}</td>
              <td style={{ padding: "6px 0" }}>
                {l.status === "PENDING" ? (
                  <>
                    <button type="button" onClick={() => approve(l.id)}>
                      Approve
                    </button>{" "}
                    <button type="button" onClick={() => reject(l.id)}>
                      Reject
                    </button>
                  </>
                ) : (
                  <span>-</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

