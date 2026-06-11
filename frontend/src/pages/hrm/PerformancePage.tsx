import { useEffect, useMemo, useState } from "react";

import { HrmNav } from "../../components/HrmNav";
import { useAuth } from "../../auth/useAuth";
import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";

type EmployeeDto = { id: number; employeeCode: string; fullName: string };
type CycleDto = { id: number; name: string; startDate: string; endDate: string; status: string };
type ReviewDto = {
  id: number;
  cycleId: number;
  cycleName: string;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  score: number | null;
  summary: string | null;
  status: string;
  createdAt: string;
};

export function PerformancePage() {
  const { accessToken } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [cycles, setCycles] = useState<CycleDto[]>([]);
  const [reviews, setReviews] = useState<ReviewDto[]>([]);

  const [cycleName, setCycleName] = useState("");
  const [cycleStart, setCycleStart] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [cycleEnd, setCycleEnd] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [cycleStatus, setCycleStatus] = useState<string>("OPEN");

  const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
  const [reviewScore, setReviewScore] = useState<string>("");
  const [reviewSummary, setReviewSummary] = useState("");
  const [reviewStatus, setReviewStatus] = useState<string>("DRAFT");

  const load = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      const [emps, cyc] = await Promise.all([
        apiFetch<EmployeeDto[]>("/api/v1/hrm/employees", { method: "GET", token: accessToken }),
        apiFetch<CycleDto[]>("/api/v1/hrm/performance/cycles", { method: "GET", token: accessToken }),
      ]);
      setEmployees(emps);
      setCycles(cyc);
      if (cyc.length > 0 && selectedCycleId == null) setSelectedCycleId(cyc[0].id);
      if (cyc.length === 0) setSelectedCycleId(null);
      if (emps.length > 0 && selectedEmployeeId == null) setSelectedEmployeeId(emps[0].id);
      if (emps.length === 0) setSelectedEmployeeId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load performance data");
    }
  };

  const loadReviews = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      const qs = selectedCycleId ? `?cycleId=${encodeURIComponent(String(selectedCycleId))}` : "";
      const list = await apiFetch<ReviewDto[]>(`/api/v1/hrm/performance/reviews${qs}`, { method: "GET", token: accessToken });
      setReviews(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load reviews");
    }
  };

  useEffect(() => {
    load().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  useEffect(() => {
    loadReviews().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCycleId, accessToken]);

  const cycleIds = useMemo(() => cycles.map((c) => c.id), [cycles]);
  const employeeIds = useMemo(() => employees.map((e) => e.id), [employees]);

  const createCycle = async () => {
    if (!accessToken) return;
    setError(null);
    try {
      const created = await apiFetch<CycleDto>("/api/v1/hrm/performance/cycles", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({ name: cycleName, startDate: cycleStart, endDate: cycleEnd, status: cycleStatus }),
      });
      setCycleName("");
      setCycles((prev) => [created, ...prev]);
      setSelectedCycleId(created.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create cycle");
    }
  };

  const upsertReview = async () => {
    if (!accessToken || !selectedCycleId || !selectedEmployeeId) return;
    setError(null);
    try {
      await apiFetch<ReviewDto>("/api/v1/hrm/performance/reviews", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          cycleId: selectedCycleId,
          employeeId: selectedEmployeeId,
          score: reviewScore === "" ? undefined : Number(reviewScore),
          summary: reviewSummary || undefined,
          status: reviewStatus,
        }),
      });
      setReviewScore("");
      setReviewSummary("");
      await loadReviews();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save review");
    }
  };

  return (
    <div className="hrm-overview-page">
      <h1 className="hrm-overview-title">Performance</h1>
      <HrmNav />
      {error ? <p className="employees-error">{error}</p> : null}

      <section className="hrm-overview-section">
        <h2>Create review cycle</h2>
        <div className="employees-create-grid">
          <label htmlFor="cycleName">Name</label>
          <input id="cycleName" value={cycleName} onChange={(e) => setCycleName(e.target.value)} placeholder="2026 H1 Review" />
          <label htmlFor="cycleStart">Start</label>
          <input id="cycleStart" value={cycleStart} onChange={(e) => setCycleStart(e.target.value)} />
          <label htmlFor="cycleEnd">End</label>
          <input id="cycleEnd" value={cycleEnd} onChange={(e) => setCycleEnd(e.target.value)} />
          <label htmlFor="cycleStatus">Status</label>
          <select id="cycleStatus" aria-label="Cycle status" value={cycleStatus} onChange={(e) => setCycleStatus(e.target.value)}>
            <option value="OPEN">OPEN</option>
            <option value="CLOSED">CLOSED</option>
          </select>
        </div>
        <div className="employees-create-actions">
          <button type="button" onClick={createCycle} disabled={!cycleName.trim()}>
            Create
          </button>
        </div>
      </section>

      <section className="hrm-overview-section">
        <h2>Reviews</h2>
        <div className="employees-create-grid">
          <label htmlFor="revCycle">Cycle</label>
          {cycles.length === 0 ? (
            <select id="revCycle" disabled aria-label="Cycle" value="">
              <option value="">No cycles</option>
            </select>
          ) : (
            <select
              id="revCycle"
              aria-label="Cycle"
              value={selectValueForIds(selectedCycleId, cycleIds)}
              onChange={(e) => setSelectedCycleId(Number(e.target.value))}
            >
              {cycles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.status})
                </option>
              ))}
            </select>
          )}

          <label htmlFor="revEmployee">Employee</label>
          {employees.length === 0 ? (
            <select id="revEmployee" disabled aria-label="Employee" value="">
              <option value="">No employees</option>
            </select>
          ) : (
            <select
              id="revEmployee"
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

          <label htmlFor="revScore">Score (0-100)</label>
          <input id="revScore" type="number" value={reviewScore} onChange={(e) => setReviewScore(e.target.value)} />

          <label htmlFor="revStatus">Status</label>
          <select id="revStatus" aria-label="Review status" value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)}>
            <option value="DRAFT">DRAFT</option>
            <option value="SUBMITTED">SUBMITTED</option>
            <option value="APPROVED">APPROVED</option>
          </select>

          <label htmlFor="revSummary">Summary</label>
          <input id="revSummary" value={reviewSummary} onChange={(e) => setReviewSummary(e.target.value)} placeholder="Notes..." />
        </div>
        <div className="employees-create-actions">
          <button type="button" onClick={upsertReview} disabled={!selectedCycleId || !selectedEmployeeId}>
            Save review
          </button>
        </div>

        {reviews.length === 0 ? (
          <p className="form-hint">No reviews yet.</p>
        ) : (
          <table className="employees-table">
            <thead>
              <tr>
                <th>Cycle</th>
                <th>Employee</th>
                <th>Score</th>
                <th>Status</th>
                <th>Summary</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id}>
                  <td>{r.cycleName}</td>
                  <td>
                    {r.employeeCode} - {r.employeeName}
                  </td>
                  <td>{r.score ?? "-"}</td>
                  <td>{r.status}</td>
                  <td>{r.summary ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

