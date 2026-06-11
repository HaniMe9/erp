import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { useAuth } from "../../auth/useAuth";
import { FinanceNav } from "../../components/FinanceNav";

type EmployeeRow = {
  id: number;
  employeeCode: string;
  fullName: string;
  email: string | null;
  departmentName?: string | null;
  jobTitle: string | null;
  status: string;
  baseSalary?: number;
  taxableAllowances?: number;
  nonTaxableAllowances?: number;
};

type AccountDto = { id: number; code: string; name: string; type: string };

type PayrollRunLineDto = {
  id: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  departmentName: string | null;
  baseSalary: number;
  taxableAllowances: number;
  nonTaxableAllowances: number;
  overtime: number;
  bonus: number;
  totalGross: number;
  pensionEE: number;
  pensionER: number;
  taxableIncome: number;
  pit: number;
  netPay: number;
  bankTransferRequired: boolean;
};

type PayrollRunDto = {
  id: number;
  periodYear: number;
  periodMonth: number;
  runDate: string;
  notes: string | null;
  journalEntryId: number | null;
  createdAt: string;
  lines: PayrollRunLineDto[];
};

type TaxBracket = { from: number; to: number | null; rate: number; deduction: number };

const PIT_2026_SCHEDULE_A: TaxBracket[] = [
  { from: 0, to: 2000, rate: 0.0, deduction: 0 },
  { from: 2001, to: 4000, rate: 0.1, deduction: 200 },
  { from: 4001, to: 7000, rate: 0.15, deduction: 400 },
  { from: 7001, to: 10000, rate: 0.2, deduction: 750 },
  { from: 10001, to: 14000, rate: 0.25, deduction: 1250 },
  { from: 14001, to: 18000, rate: 0.3, deduction: 1950 },
  { from: 18001, to: null, rate: 0.35, deduction: 2850 },
];

function clamp0(n: number) {
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function computePitScheduleA(monthlyTaxableIncome: number) {
  const ti = clamp0(monthlyTaxableIncome);
  const bracket =
    PIT_2026_SCHEDULE_A.find((b) => ti >= b.from && (b.to == null ? true : ti <= b.to)) ??
    PIT_2026_SCHEDULE_A[PIT_2026_SCHEDULE_A.length - 1];
  const pit = Math.max(0, ti * bracket.rate - bracket.deduction);
  return { pit: round2(pit), bracket };
}

type PayrollInputs = {
  baseSalary: number;
  taxableAllowances: number;
  nonTaxableAllowances: number;
  overtime: number;
  bonus: number;
};

type PayrollResult = {
  totalGross: number;
  pensionEE: number;
  pensionER: number;
  taxableIncome: number;
  pit: number;
  netPay: number;
  bankTransferRequired: boolean;
};

function computePayroll(i: PayrollInputs): PayrollResult {
  const baseSalary = clamp0(i.baseSalary);
  const taxableAllowances = clamp0(i.taxableAllowances);
  const nonTaxableAllowances = clamp0(i.nonTaxableAllowances);
  const overtime = clamp0(i.overtime);
  const bonus = clamp0(i.bonus);

  const totalGross = baseSalary + taxableAllowances + overtime + bonus;
  const pensionEE = baseSalary * 0.07;
  const pensionER = baseSalary * 0.11;

  const taxableIncome = Math.max(0, totalGross - pensionEE - nonTaxableAllowances);
  const { pit } = computePitScheduleA(taxableIncome);

  const netPay = Math.max(0, totalGross - pensionEE - pit);
  return {
    totalGross: round2(totalGross),
    pensionEE: round2(pensionEE),
    pensionER: round2(pensionER),
    taxableIncome: round2(taxableIncome),
    pit,
    netPay: round2(netPay),
    bankTransferRequired: netPay > 50000,
  };
}

function openDownload(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

export function PayrollPage() {
  const { accessToken } = useAuth();
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [accounts, setAccounts] = useState<AccountDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedRun, setSavedRun] = useState<PayrollRunDto | null>(null);
  const [recentRuns, setRecentRuns] = useState<Array<Pick<PayrollRunDto, "id" | "periodYear" | "periodMonth" | "runDate" | "journalEntryId">>>(
    [],
  );

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
  const [periodYear, setPeriodYear] = useState<number>(() => new Date().getFullYear());
  const [periodMonth, setPeriodMonth] = useState<number>(() => new Date().getMonth() + 1);
  const [runDate, setRunDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState<string>("");
  const [postToJournal, setPostToJournal] = useState<boolean>(false);
  const [salaryExpenseAccountId, setSalaryExpenseAccountId] = useState<number | null>(null);
  const [accruedWagesAccountId, setAccruedWagesAccountId] = useState<number | null>(null);
  const [incomeTaxPayableAccountId, setIncomeTaxPayableAccountId] = useState<number | null>(null);
  const [pensionPayableAccountId, setPensionPayableAccountId] = useState<number | null>(null);

  const [inputs, setInputs] = useState<PayrollInputs>({
    baseSalary: 0,
    taxableAllowances: 0,
    nonTaxableAllowances: 0,
    overtime: 0,
    bonus: 0,
  });

  useEffect(() => {
    const load = async () => {
      if (!accessToken) return;
      setError(null);
      try {
        const [emps, coa, runs] = await Promise.all([
          apiFetch<EmployeeRow[]>("/api/v1/hrm/employees", { method: "GET", token: accessToken }),
          apiFetch<AccountDto[]>("/api/v1/finance/chart-of-accounts", { method: "GET", token: accessToken }),
          apiFetch<any[]>("/api/v1/finance/payroll/runs?limit=10", { method: "GET", token: accessToken }),
        ]);
        setEmployees(emps);
        setAccounts(coa);
        setRecentRuns(
          runs.map((r) => ({
            id: Number(r.id),
            periodYear: Number(r.periodYear),
            periodMonth: Number(r.periodMonth),
            runDate: String(r.runDate),
            journalEntryId: r.journalEntryId == null ? null : Number(r.journalEntryId),
          })),
        );
        if (emps.length > 0 && selectedEmployeeId == null) setSelectedEmployeeId(emps[0].id);
        if (emps.length === 0) setSelectedEmployeeId(null);
        if (coa.length > 0) {
          if (salaryExpenseAccountId == null) setSalaryExpenseAccountId(coa[0].id);
          if (accruedWagesAccountId == null) setAccruedWagesAccountId(coa[0].id);
          if (incomeTaxPayableAccountId == null) setIncomeTaxPayableAccountId(coa[0].id);
          if (pensionPayableAccountId == null) setPensionPayableAccountId(coa[0].id);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load payroll data");
      }
    };
    load().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const selected = useMemo(
    () => employees.find((e) => e.id === selectedEmployeeId) ?? null,
    [employees, selectedEmployeeId],
  );

  const result = useMemo(() => computePayroll(inputs), [inputs]);

  const applyEmployeeDefaults = () => {
    if (!selected) return;
    setInputs((p) => ({
      ...p,
      baseSalary: Number(selected.baseSalary ?? p.baseSalary ?? 0),
      taxableAllowances: Number(selected.taxableAllowances ?? p.taxableAllowances ?? 0),
      nonTaxableAllowances: Number(selected.nonTaxableAllowances ?? p.nonTaxableAllowances ?? 0),
    }));
  };

  const savePayrollRun = async () => {
    if (!accessToken || !selectedEmployeeId) return;
    setError(null);
    setSaving(true);
    try {
      const body: any = {
        periodYear,
        periodMonth,
        runDate,
        notes: notes || undefined,
        postToJournal,
        lines: [
          {
            employeeId: selectedEmployeeId,
            baseSalary: inputs.baseSalary,
            taxableAllowances: inputs.taxableAllowances,
            nonTaxableAllowances: inputs.nonTaxableAllowances,
            overtime: inputs.overtime,
            bonus: inputs.bonus,
          },
        ],
      };
      if (postToJournal) {
        body.postingAccounts = {
          salaryExpenseAccountId,
          accruedWagesAccountId,
          incomeTaxPayableAccountId,
          pensionPayableAccountId,
        };
      }
      const created = await apiFetch<PayrollRunDto>("/api/v1/finance/payroll/runs", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify(body),
      });
      setSavedRun(created);
      const runs = await apiFetch<any[]>("/api/v1/finance/payroll/runs?limit=10", { method: "GET", token: accessToken });
      setRecentRuns(
        runs.map((r) => ({
          id: Number(r.id),
          periodYear: Number(r.periodYear),
          periodMonth: Number(r.periodMonth),
          runDate: String(r.runDate),
          journalEntryId: r.journalEntryId == null ? null : Number(r.journalEntryId),
        })),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save payroll run");
    } finally {
      setSaving(false);
    }
  };

  const loadRun = async (id: number) => {
    if (!accessToken) return;
    setError(null);
    try {
      const run = await apiFetch<PayrollRunDto>(`/api/v1/finance/payroll/runs/${id}`, { method: "GET", token: accessToken });
      setSavedRun(run);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load payroll run");
    }
  };

  return (
    <div className="payroll-page">
      <h1 className="payroll-title">Payroll (Ethiopia / FDRE)</h1>
      <FinanceNav />

      {error ? <p className="payroll-error">{error}</p> : null}

      <div className="payroll-grid">
        <div className="payroll-panel">
          <h3 className="payroll-panel-title">Employee</h3>
          {employees.length === 0 ? (
            <p className="form-hint">No employees found. Create employees first in HRM → Employees.</p>
          ) : (
            <select
              aria-label="Employee"
              value={selectedEmployeeId ?? ""}
              onChange={(e) => setSelectedEmployeeId(Number(e.target.value))}
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.employeeCode} — {e.fullName}
                </option>
              ))}
            </select>
          )}

          {selected ? (
            <div className="payroll-emp-meta">
              <div>
                <span className="form-hint">Department</span>
                <div>{selected.departmentName ?? "-"}</div>
              </div>
              <div>
                <span className="form-hint">Job title</span>
                <div>{selected.jobTitle ?? "-"}</div>
              </div>
              <div>
                <span className="form-hint">Status</span>
                <div>{selected.status}</div>
              </div>
            </div>
          ) : null}

          <div style={{ marginTop: 12 }}>
            <h4 style={{ margin: "0 0 8px" }}>Payroll run</h4>
            <div className="payroll-inputs">
              <label htmlFor="payPeriodYear">Period year</label>
              <input id="payPeriodYear" type="number" value={periodYear} onChange={(e) => setPeriodYear(Number(e.target.value))} />

              <label htmlFor="payPeriodMonth">Period month</label>
              <input id="payPeriodMonth" type="number" value={periodMonth} onChange={(e) => setPeriodMonth(Number(e.target.value))} />

              <label htmlFor="payRunDate">Run date</label>
              <input id="payRunDate" value={runDate} onChange={(e) => setRunDate(e.target.value)} />

              <label htmlFor="payNotes">Notes</label>
              <input id="payNotes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional memo" />
            </div>

            <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
              <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input type="checkbox" checked={postToJournal} onChange={(e) => setPostToJournal(e.target.checked)} />
                Post accounting journal entry automatically
              </label>
              {postToJournal ? (
                <div className="payroll-inputs">
                  <label>Salary expense</label>
                  <select
                    aria-label="Salary expense account"
                    value={salaryExpenseAccountId ?? ""}
                    onChange={(e) => setSalaryExpenseAccountId(Number(e.target.value))}
                  >
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.code} - {a.name}
                      </option>
                    ))}
                  </select>

                  <label>Accrued wages</label>
                  <select
                    aria-label="Accrued wages account"
                    value={accruedWagesAccountId ?? ""}
                    onChange={(e) => setAccruedWagesAccountId(Number(e.target.value))}
                  >
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.code} - {a.name}
                      </option>
                    ))}
                  </select>

                  <label>Income tax payable</label>
                  <select
                    aria-label="Income tax payable account"
                    value={incomeTaxPayableAccountId ?? ""}
                    onChange={(e) => setIncomeTaxPayableAccountId(Number(e.target.value))}
                  >
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.code} - {a.name}
                      </option>
                    ))}
                  </select>

                  <label>Pension payable</label>
                  <select
                    aria-label="Pension payable account"
                    value={pensionPayableAccountId ?? ""}
                    onChange={(e) => setPensionPayableAccountId(Number(e.target.value))}
                  >
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.code} - {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <button type="button" onClick={savePayrollRun} disabled={!selected || saving}>
                {saving ? "Saving..." : "Save payroll run"}
              </button>
            </div>
          </div>

          {recentRuns.length > 0 ? (
            <div style={{ marginTop: 12 }}>
              <h4 style={{ margin: "0 0 8px" }}>Recent runs</h4>
              <ul style={{ margin: 0, paddingLeft: "1.25rem" }}>
                {recentRuns.map((r) => (
                  <li key={r.id}>
                    <button type="button" onClick={() => loadRun(r.id)}>
                      {r.periodYear}-{String(r.periodMonth).padStart(2, "0")} ({r.runDate}){r.journalEntryId ? " — posted" : ""}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="payroll-panel">
          <h3 className="payroll-panel-title">Inputs (Monthly)</h3>
          <div style={{ marginBottom: 8 }}>
            <button type="button" onClick={applyEmployeeDefaults} disabled={!selected}>
              Load employee payroll defaults
            </button>
          </div>
          <div className="payroll-inputs">
            <label htmlFor="payBaseSalary">Base salary (ETB)</label>
            <input
              id="payBaseSalary"
              type="number"
              value={inputs.baseSalary}
              onChange={(e) => setInputs((p) => ({ ...p, baseSalary: Number(e.target.value) }))}
            />
            <label htmlFor="payTaxableAllowances">Taxable allowances (ETB)</label>
            <input
              id="payTaxableAllowances"
              type="number"
              value={inputs.taxableAllowances}
              onChange={(e) => setInputs((p) => ({ ...p, taxableAllowances: Number(e.target.value) }))}
            />
            <label htmlFor="payNonTaxableAllowances">Non-taxable allowances (ETB)</label>
            <input
              id="payNonTaxableAllowances"
              type="number"
              value={inputs.nonTaxableAllowances}
              onChange={(e) => setInputs((p) => ({ ...p, nonTaxableAllowances: Number(e.target.value) }))}
            />
            <label htmlFor="payOvertime">Overtime (ETB)</label>
            <input
              id="payOvertime"
              type="number"
              value={inputs.overtime}
              onChange={(e) => setInputs((p) => ({ ...p, overtime: Number(e.target.value) }))}
            />
            <label htmlFor="payBonus">Bonus (ETB)</label>
            <input
              id="payBonus"
              type="number"
              value={inputs.bonus}
              onChange={(e) => setInputs((p) => ({ ...p, bonus: Number(e.target.value) }))}
            />
          </div>
          <p className="form-hint">
            Pension is computed on base salary only: Employee 7% + Employer 11% (tracked as liability).
          </p>
        </div>

        <div className="payroll-panel">
          <h3 className="payroll-panel-title">Results</h3>
          <table className="payroll-results">
            <tbody>
              <tr>
                <td>Total gross</td>
                <td>{result.totalGross.toFixed(2)} ETB</td>
              </tr>
              <tr>
                <td>Pension (Employee 7%)</td>
                <td>{result.pensionEE.toFixed(2)} ETB</td>
              </tr>
              <tr>
                <td>Pension (Employer 11%)</td>
                <td>{result.pensionER.toFixed(2)} ETB</td>
              </tr>
              <tr>
                <td>Taxable income</td>
                <td>{result.taxableIncome.toFixed(2)} ETB</td>
              </tr>
              <tr>
                <td>Employment income tax (PIT)</td>
                <td>{result.pit.toFixed(2)} ETB</td>
              </tr>
              <tr>
                <td>
                  <b>Net pay</b>
                </td>
                <td>
                  <b>{result.netPay.toFixed(2)} ETB</b>
                </td>
              </tr>
            </tbody>
          </table>

          {result.bankTransferRequired ? (
            <p className="payroll-warning">50k rule: Net pay is above 50,000 ETB → bank transfer required.</p>
          ) : null}

          <div className="payroll-actions">
            <button
              type="button"
              onClick={() => savedRun && openDownload(`/api/v1/finance/payroll/runs/${savedRun.id}/exports/erca.csv`)}
              disabled={!savedRun}
            >
              Export ERCA PIT (CSV)
            </button>
            <button
              type="button"
              onClick={() => savedRun && openDownload(`/api/v1/finance/payroll/runs/${savedRun.id}/exports/poessa.csv`)}
              disabled={!savedRun}
            >
              Export POESSA (CSV)
            </button>
            <button
              type="button"
              onClick={() => savedRun && openDownload(`/api/v1/finance/payroll/runs/${savedRun.id}/exports/bank.csv`)}
              disabled={!savedRun}
            >
              Export Bank Bulk (CSV)
            </button>
          </div>

          <div className="payroll-note">
            <h4 className="payroll-note-title">Accounting draft (future automation)</h4>
            <ol className="payroll-note-list">
              <li>Debit: Salary Expense (Gross + 11% Pension)</li>
              <li>Credit: Accrued Wages (Net Pay Payable)</li>
              <li>Credit: Income Tax Payable (ERCA)</li>
              <li>Credit: Pension Payable (POESSA 18%)</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

