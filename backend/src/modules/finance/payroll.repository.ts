import { pool } from "../../db/pool";

import type { PayrollRunDto, PayrollRunLineDto } from "./finance.types";

type PayrollRunHeaderRow = {
  id: number;
  companyId: number;
  periodYear: number;
  periodMonth: number;
  runDate: string;
  notes: string | null;
  journalEntryId: number | null;
  createdAt: string;
};

export const payrollRepository = {
  async listRuns(companyId: number, limit = 20): Promise<PayrollRunHeaderRow[]> {
    const [rows] = await pool.execute(
      `SELECT id,
              company_id as companyId,
              period_year as periodYear,
              period_month as periodMonth,
              DATE_FORMAT(run_date, '%Y-%m-%d') as runDate,
              notes,
              journal_entry_id as journalEntryId,
              DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%s.000Z') as createdAt
       FROM payroll_runs
       WHERE company_id = ?
       ORDER BY run_date DESC, id DESC
       LIMIT ?`,
      [companyId, limit],
    );
    return rows as any[];
  },

  async getRun(companyId: number, id: number): Promise<PayrollRunDto | null> {
    const [rows] = await pool.execute(
      `SELECT id,
              company_id as companyId,
              period_year as periodYear,
              period_month as periodMonth,
              DATE_FORMAT(run_date, '%Y-%m-%d') as runDate,
              notes,
              journal_entry_id as journalEntryId,
              DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%s.000Z') as createdAt
       FROM payroll_runs
       WHERE company_id = ? AND id = ?
       LIMIT 1`,
      [companyId, id],
    );
    const header = (rows as any[])[0] as PayrollRunHeaderRow | undefined;
    if (!header) return null;

    const [lineRows] = await pool.execute(
      `SELECT l.id,
              l.employee_id as employeeId,
              e.employee_code as employeeCode,
              e.full_name as employeeName,
              d.name as departmentName,
              l.base_salary as baseSalary,
              l.taxable_allowances as taxableAllowances,
              l.non_taxable_allowances as nonTaxableAllowances,
              l.overtime,
              l.bonus,
              l.total_gross as totalGross,
              l.pension_ee as pensionEE,
              l.pension_er as pensionER,
              l.taxable_income as taxableIncome,
              l.pit,
              l.net_pay as netPay,
              l.bank_transfer_required as bankTransferRequired
       FROM payroll_run_lines l
       JOIN employees e ON e.id = l.employee_id
       LEFT JOIN departments d ON d.id = e.department_id
       WHERE l.payroll_run_id = ?
       ORDER BY e.employee_code ASC`,
      [header.id],
    );

    const lines: PayrollRunLineDto[] = (lineRows as any[]).map((r) => ({
      id: Number(r.id),
      employeeId: Number(r.employeeId),
      employeeCode: String(r.employeeCode),
      employeeName: String(r.employeeName),
      departmentName: (r.departmentName as string | null) ?? null,
      baseSalary: Number(r.baseSalary),
      taxableAllowances: Number(r.taxableAllowances),
      nonTaxableAllowances: Number(r.nonTaxableAllowances),
      overtime: Number(r.overtime),
      bonus: Number(r.bonus),
      totalGross: Number(r.totalGross),
      pensionEE: Number(r.pensionEE),
      pensionER: Number(r.pensionER),
      taxableIncome: Number(r.taxableIncome),
      pit: Number(r.pit),
      netPay: Number(r.netPay),
      bankTransferRequired: Boolean(r.bankTransferRequired),
    }));

    return {
      id: header.id,
      companyId: header.companyId,
      periodYear: header.periodYear,
      periodMonth: header.periodMonth,
      runDate: header.runDate,
      notes: header.notes,
      journalEntryId: header.journalEntryId,
      createdAt: header.createdAt,
      lines,
    };
  },

  async createRun(input: {
    companyId: number;
    createdByUserId: number | null;
    periodYear: number;
    periodMonth: number;
    runDate: string;
    notes?: string;
    postingAccounts?: {
      salaryExpenseAccountId: number;
      accruedWagesAccountId: number;
      incomeTaxPayableAccountId: number;
      pensionPayableAccountId: number;
    };
    lines: Array<{
      employeeId: number;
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
    }>;
    postToJournal: boolean;
  }): Promise<PayrollRunDto> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [runResult] = await conn.execute(
        `INSERT INTO payroll_runs
          (company_id, period_year, period_month, run_date, notes,
           salary_expense_account_id, accrued_wages_account_id, income_tax_payable_account_id, pension_payable_account_id,
           created_by_user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          input.companyId,
          input.periodYear,
          input.periodMonth,
          input.runDate,
          input.notes ?? null,
          input.postingAccounts?.salaryExpenseAccountId ?? null,
          input.postingAccounts?.accruedWagesAccountId ?? null,
          input.postingAccounts?.incomeTaxPayableAccountId ?? null,
          input.postingAccounts?.pensionPayableAccountId ?? null,
          input.createdByUserId,
        ],
      );
      const payrollRunId = (runResult as any).insertId as number;

      // Validate employees belong to this company
      const employeeIds = input.lines.map((l) => l.employeeId);
      if (employeeIds.length === 0) throw new Error("No payroll lines provided");
      const placeholders = employeeIds.map(() => "?").join(",");
      const [empRows] = await conn.execute(
        `SELECT id FROM employees WHERE company_id = ? AND id IN (${placeholders})`,
        [input.companyId, ...employeeIds],
      );
      const allowed = new Set((empRows as any[]).map((r) => Number(r.id)));
      for (const employeeId of employeeIds) {
        if (!allowed.has(employeeId)) throw new Error(`Employee not found in company: ${employeeId}`);
      }

      for (const l of input.lines) {
        await conn.execute(
          `INSERT INTO payroll_run_lines
            (payroll_run_id, employee_id,
             base_salary, taxable_allowances, non_taxable_allowances, overtime, bonus,
             total_gross, pension_ee, pension_er, taxable_income, pit, net_pay, bank_transfer_required)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            payrollRunId,
            l.employeeId,
            l.baseSalary,
            l.taxableAllowances,
            l.nonTaxableAllowances,
            l.overtime,
            l.bonus,
            l.totalGross,
            l.pensionEE,
            l.pensionER,
            l.taxableIncome,
            l.pit,
            l.netPay,
            l.bankTransferRequired ? 1 : 0,
          ],
        );
      }

      let journalEntryId: number | null = null;
      if (input.postToJournal) {
        if (!input.postingAccounts) throw new Error("postingAccounts is required when postToJournal is true");

        const totals = input.lines.reduce(
          (acc, l) => {
            acc.totalGross += l.totalGross;
            acc.pensionER += l.pensionER;
            acc.netPay += l.netPay;
            acc.pit += l.pit;
            acc.pensionTotal += l.pensionEE + l.pensionER;
            return acc;
          },
          { totalGross: 0, pensionER: 0, netPay: 0, pit: 0, pensionTotal: 0 },
        );

        const salaryExpenseDebit = Number((totals.totalGross + totals.pensionER).toFixed(2));
        const accruedWagesCredit = Number(totals.netPay.toFixed(2));
        const incomeTaxCredit = Number(totals.pit.toFixed(2));
        const pensionPayableCredit = Number(totals.pensionTotal.toFixed(2));

        // Double-entry: debit must equal credits
        const creditSum = Number((accruedWagesCredit + incomeTaxCredit + pensionPayableCredit).toFixed(2));
        const diff = Math.abs(salaryExpenseDebit - creditSum);
        if (diff > 0.01) {
          throw new Error(`Journal totals mismatch: debit=${salaryExpenseDebit} credit=${creditSum}`);
        }

        const [entryResult] = await conn.execute(
          "INSERT INTO journal_entries (company_id, date, reference, memo) VALUES (?, ?, ?, ?)",
          [
            input.companyId,
            input.runDate,
            `PAYROLL-${input.periodYear}-${String(input.periodMonth).padStart(2, "0")}`,
            input.notes ?? null,
          ],
        );
        journalEntryId = (entryResult as any).insertId as number;

        const lines = [
          { accountId: input.postingAccounts.salaryExpenseAccountId, debit: salaryExpenseDebit, credit: 0 },
          { accountId: input.postingAccounts.accruedWagesAccountId, debit: 0, credit: accruedWagesCredit },
          { accountId: input.postingAccounts.incomeTaxPayableAccountId, debit: 0, credit: incomeTaxCredit },
          { accountId: input.postingAccounts.pensionPayableAccountId, debit: 0, credit: pensionPayableCredit },
        ];

        for (const line of lines) {
          await conn.execute(
            "INSERT INTO journal_lines (journal_entry_id, account_id, debit, credit) VALUES (?, ?, ?, ?)",
            [journalEntryId, line.accountId, line.debit, line.credit],
          );
        }

        await conn.execute("UPDATE payroll_runs SET journal_entry_id = ? WHERE id = ?", [journalEntryId, payrollRunId]);
      }

      await conn.commit();
      const run = await this.getRun(input.companyId, payrollRunId);
      if (!run) throw new Error("Payroll run not found after create");
      return run;
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },
};

