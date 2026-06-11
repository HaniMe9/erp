import { z } from "zod";

import { HttpError } from "../../utils/httpError";
import { financeRepository } from "./finance.repository";
import type { AccountType, ChartOfAccountDto, JournalEntryDto, TrialBalanceReport, PnlReport, PayrollRunCreateInput, PayrollRunDto } from "./finance.types";
import { computePayrollEthiopia2026 } from "./payroll.engine";
import { payrollRepository } from "./payroll.repository";

const coaCreateSchema = z.object({
  code: z.string().min(1).max(30),
  name: z.string().min(2).max(200),
  type: z.enum(["ASSET", "LIABILITY", "EQUITY", "REVENUE", "EXPENSE"]).transform((t) => t as AccountType),
});

const coaUpdateSchema = coaCreateSchema.extend({
  id: z.coerce.number().int().positive(),
});

const journalEntryCreateSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reference: z.string().max(100).optional(),
  memo: z.string().optional(),
  lines: z
    .array(
      z.object({
        accountId: z.coerce.number().int().positive(),
        debit: z.coerce.number().nonnegative(),
        credit: z.coerce.number().nonnegative(),
      }),
    )
    .min(2),
});

const payrollRunCreateSchema = z.object({
  periodYear: z.coerce.number().int().min(2000).max(2100),
  periodMonth: z.coerce.number().int().min(1).max(12),
  runDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().max(2000).optional(),
  postToJournal: z.coerce.boolean().optional().default(false),
  postingAccounts: z
    .object({
      salaryExpenseAccountId: z.coerce.number().int().positive(),
      accruedWagesAccountId: z.coerce.number().int().positive(),
      incomeTaxPayableAccountId: z.coerce.number().int().positive(),
      pensionPayableAccountId: z.coerce.number().int().positive(),
    })
    .optional(),
  lines: z
    .array(
      z.object({
        employeeId: z.coerce.number().int().positive(),
        baseSalary: z.coerce.number().nonnegative(),
        taxableAllowances: z.coerce.number().nonnegative(),
        nonTaxableAllowances: z.coerce.number().nonnegative(),
        overtime: z.coerce.number().nonnegative(),
        bonus: z.coerce.number().nonnegative(),
      }),
    )
    .min(1),
});

export const financeService = {
  async listChartOfAccounts(companyId: number): Promise<ChartOfAccountDto[]> {
    return financeRepository.listChartOfAccounts(companyId);
  },

  async createChartOfAccount(companyId: number, input: unknown): Promise<ChartOfAccountDto> {
    const parsed = coaCreateSchema.parse(input);
    const account = await financeRepository.createChartOfAccount({
      companyId,
      code: parsed.code,
      name: parsed.name,
      type: parsed.type,
    });
    return account;
  },

  async updateChartOfAccount(companyId: number, id: number, input: unknown): Promise<ChartOfAccountDto> {
    const parsed = coaUpdateSchema.parse({ id, ...(input as Record<string, unknown>) });
    const existing = await financeRepository.getChartOfAccount(companyId, id);
    if (!existing) throw new HttpError(404, "Account not found");

    await financeRepository.updateChartOfAccount({
      companyId,
      id,
      code: parsed.code,
      name: parsed.name,
      type: parsed.type,
    });

    const updated = await financeRepository.getChartOfAccount(companyId, id);
    if (!updated) throw new HttpError(404, "Account not found");
    return updated;
  },

  async deleteChartOfAccount(companyId: number, id: number): Promise<void> {
    const existing = await financeRepository.getChartOfAccount(companyId, id);
    if (!existing) throw new HttpError(404, "Account not found");
    await financeRepository.deleteChartOfAccount(companyId, id);
  },

  async createJournalEntry(companyId: number, input: unknown): Promise<JournalEntryDto> {
    const parsed = journalEntryCreateSchema.parse(input);

    // Validate debit/credit per line and double-entry totals.
    const lines = parsed.lines.map((l) => {
      const debit = Number(l.debit);
      const credit = Number(l.credit);
      if (debit > 0 && credit > 0) {
        throw new HttpError(400, "Each line must be either debit or credit (not both)");
      }
      if (debit === 0 && credit === 0) {
        throw new HttpError(400, "Each line must have a non-zero debit or credit");
      }
      return { accountId: l.accountId, debit, credit };
    });

    const debitSum = lines.reduce((acc, l) => acc + l.debit, 0);
    const creditSum = lines.reduce((acc, l) => acc + l.credit, 0);

    // Allow small rounding differences for decimals
    const diff = Math.abs(debitSum - creditSum);
    if (diff > 0.0001) {
      throw new HttpError(400, `Double-entry mismatch: debit=${debitSum} credit=${creditSum}`);
    }

    const repoInput: Parameters<typeof financeRepository.createJournalEntry>[0] = {
      companyId,
      date: parsed.date,
      lines,
    };
    if (parsed.reference) repoInput.reference = parsed.reference;
    if (parsed.memo) repoInput.memo = parsed.memo;

    return financeRepository.createJournalEntry(repoInput);
  },

  async listJournalEntries(companyId: number, input: { from?: string; to?: string; limit?: number }): Promise<JournalEntryDto[]> {
    return financeRepository.listJournalEntries({ companyId, ...input });
  },

  async trialBalance(companyId: number, input: { from: string; to: string }): Promise<TrialBalanceReport> {
    return financeRepository.trialBalance({ companyId, from: input.from, to: input.to });
  },

  async pnl(companyId: number, input: { from: string; to: string }): Promise<PnlReport> {
    return financeRepository.pnl({ companyId, from: input.from, to: input.to });
  },

  async listPayrollRuns(companyId: number, limit?: number) {
    return payrollRepository.listRuns(companyId, limit ?? 20);
  },

  async getPayrollRun(companyId: number, id: number): Promise<PayrollRunDto> {
    const run = await payrollRepository.getRun(companyId, id);
    if (!run) throw new HttpError(404, "Payroll run not found");
    return run;
  },

  async createPayrollRun(companyId: number, createdByUserId: number | null, input: unknown): Promise<PayrollRunDto> {
    const parsed = payrollRunCreateSchema.parse(input) as PayrollRunCreateInput & { postToJournal: boolean };
    if (parsed.postToJournal && !parsed.postingAccounts) {
      throw new HttpError(400, "postingAccounts is required when postToJournal is true");
    }

    const computedLines = parsed.lines.map((l) => {
      const r = computePayrollEthiopia2026({
        baseSalary: l.baseSalary,
        taxableAllowances: l.taxableAllowances,
        nonTaxableAllowances: l.nonTaxableAllowances,
        overtime: l.overtime,
        bonus: l.bonus,
      });
      return {
        employeeId: l.employeeId,
        baseSalary: l.baseSalary,
        taxableAllowances: l.taxableAllowances,
        nonTaxableAllowances: l.nonTaxableAllowances,
        overtime: l.overtime,
        bonus: l.bonus,
        totalGross: r.totalGross,
        pensionEE: r.pensionEE,
        pensionER: r.pensionER,
        taxableIncome: r.taxableIncome,
        pit: r.pit,
        netPay: r.netPay,
        bankTransferRequired: r.bankTransferRequired,
      };
    });

    return payrollRepository.createRun({
      companyId,
      createdByUserId,
      periodYear: parsed.periodYear,
      periodMonth: parsed.periodMonth,
      runDate: parsed.runDate,
      ...(parsed.notes ? { notes: parsed.notes } : {}),
      ...(parsed.postingAccounts ? { postingAccounts: parsed.postingAccounts } : {}),
      lines: computedLines,
      postToJournal: parsed.postToJournal,
    });
  },
};

