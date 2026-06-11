import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";
import { useAuth } from "../../auth/useAuth";
import { HrmNav } from "../../components/HrmNav";

type EmployeeDto = { id: number; employeeCode: string; fullName: string };
type AttendanceDto = {
  id: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  workDate: string;
  checkInTime: string | null;
  checkOutTime: string | null;
};

export function AttendancePage() {
  const { accessToken } = useAuth();
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [rows, setRows] = useState<AttendanceDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [employeeId, setEmployeeId] = useState<number | null>(null);
  const [workDate, setWorkDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [checkInTime, setCheckInTime] = useState<string>("");
  const [checkOutTime, setCheckOutTime] = useState<string>("");

  const load = async () => {
    if (!accessToken) return;
    const [emps, att] = await Promise.all([
      apiFetch<EmployeeDto[]>("/api/v1/hrm/employees", { method: "GET", token: accessToken }),
      apiFetch<AttendanceDto[]>("/api/v1/hrm/attendance", { method: "GET", token: accessToken }),
    ]);
    setEmployees(emps);
    setRows(att);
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

  const upsert = async () => {
    if (!accessToken || !employeeId) return;
    setError(null);
    try {
      await apiFetch<any>("/api/v1/hrm/attendance", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          employeeId,
          workDate,
          checkInTime: checkInTime || undefined,
          checkOutTime: checkOutTime || undefined,
        }),
      });
      setCheckInTime("");
      setCheckOutTime("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    }
  };

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Attendance</h1>
      <HrmNav />
      {error ? <p style={{ color: "red" }}>{error}</p> : null}

      <h3>Upsert attendance</h3>
      <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 8, alignItems: "center" }}>
        <label htmlFor="attEmployee">Employee</label>
        <select
          id="attEmployee"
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
        <label htmlFor="attWorkDate">Work Date</label>
        <input id="attWorkDate" value={workDate} onChange={(e) => setWorkDate(e.target.value)} />
        <label htmlFor="attCheckIn">Check In</label>
        <input id="attCheckIn" value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)} placeholder="HH:MM:SS" />
        <label htmlFor="attCheckOut">Check Out</label>
        <input id="attCheckOut" value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)} placeholder="HH:MM:SS" />
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={upsert} disabled={!employeeId}>
          Save
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Recent attendance</h3>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Date</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Employee</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>In</th>
            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Out</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td style={{ padding: "6px 0" }}>{r.workDate}</td>
              <td style={{ padding: "6px 0" }}>
                {r.employeeCode} - {r.employeeName}
              </td>
              <td style={{ padding: "6px 0" }}>{r.checkInTime ?? "-"}</td>
              <td style={{ padding: "6px 0" }}>{r.checkOutTime ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

