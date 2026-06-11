"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.financeService = void 0;
const zod_1 = require("zod");
const httpError_1 = require("../../utils/httpError");
const finance_repository_1 = require("./finance.repository");
const payroll_engine_1 = require("./payroll.engine");
const payroll_repository_1 = require("./payroll.repository");
const coaCreateSchema = zod_1.z.object({
    code: zod_1.z.string().min(1).max(30),
    name: zod_1.z.string().min(2).max(200),
    type: zod_1.z.enum(["ASSET", "LIABILITY", "EQUITY", "REVENUE", "EXPENSE"]).transform((t) => t),
});
const coaUpdateSchema = coaCreateSchema.extend({
    id: zod_1.z.coerce.number().int().positive(),
});
const journalEntryCreateSchema = zod_1.z.object({
    date: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    reference: zod_1.z.string().max(100).optional(),
    memo: zod_1.z.string().optional(),
    lines: zod_1.z
        .array(zod_1.z.object({
        accountId: zod_1.z.coerce.number().int().positive(),
        debit: zod_1.z.coerce.number().nonnegative(),
        credit: zod_1.z.coerce.number().nonnegative(),
    }))
        .min(2),
});
const payrollRunCreateSchema = zod_1.z.object({
    periodYear: zod_1.z.coerce.number().int().min(2000).max(2100),
    periodMonth: zod_1.z.coerce.number().int().min(1).max(12),
    runDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    notes: zod_1.z.string().max(2000).optional(),
    postToJournal: zod_1.z.coerce.boolean().optional().default(false),
    postingAccounts: zod_1.z
        .object({
        salaryExpenseAccountId: zod_1.z.coerce.number().int().positive(),
        accruedWagesAccountId: zod_1.z.coerce.number().int().positive(),
        incomeTaxPayableAccountId: zod_1.z.coerce.number().int().positive(),
        pensionPayableAccountId: zod_1.z.coerce.number().int().positive(),
    })
        .optional(),
    lines: zod_1.z
        .array(zod_1.z.object({
        employeeId: zod_1.z.coerce.number().int().positive(),
        baseSalary: zod_1.z.coerce.number().nonnegative(),
        taxableAllowances: zod_1.z.coerce.number().nonnegative(),
        nonTaxableAllowances: zod_1.z.coerce.number().nonnegative(),
        overtime: zod_1.z.coerce.number().nonnegative(),
        bonus: zod_1.z.coerce.number().nonnegative(),
    }))
        .min(1),
});
exports.financeService = {
    async listChartOfAccounts(companyId) {
        return finance_repository_1.financeRepository.listChartOfAccounts(companyId);
    },
    async createChartOfAccount(companyId, input) {
        const parsed = coaCreateSchema.parse(input);
        const account = await finance_repository_1.financeRepository.createChartOfAccount({
            companyId,
            code: parsed.code,
            name: parsed.name,
            type: parsed.type,
        });
        return account;
    },
    async updateChartOfAccount(companyId, id, input) {
        const parsed = coaUpdateSchema.parse({ id, ...input });
        const existing = await finance_repository_1.financeRepository.getChartOfAccount(companyId, id);
        if (!existing)
            throw new httpError_1.HttpError(404, "Account not found");
        await finance_repository_1.financeRepository.updateChartOfAccount({
            companyId,
            id,
            code: parsed.code,
            name: parsed.name,
            type: parsed.type,
        });
        const updated = await finance_repository_1.financeRepository.getChartOfAccount(companyId, id);
        if (!updated)
            throw new httpError_1.HttpError(404, "Account not found");
        return updated;
    },
    async deleteChartOfAccount(companyId, id) {
        const existing = await finance_repository_1.financeRepository.getChartOfAccount(companyId, id);
        if (!existing)
            throw new httpError_1.HttpError(404, "Account not found");
        await finance_repository_1.financeRepository.deleteChartOfAccount(companyId, id);
    },
    async createJournalEntry(companyId, input) {
        const parsed = journalEntryCreateSchema.parse(input);
        // Validate debit/credit per line and double-entry totals.
        const lines = parsed.lines.map((l) => {
            const debit = Number(l.debit);
            const credit = Number(l.credit);
            if (debit > 0 && credit > 0) {
                throw new httpError_1.HttpError(400, "Each line must be either debit or credit (not both)");
            }
            if (debit === 0 && credit === 0) {
                throw new httpError_1.HttpError(400, "Each line must have a non-zero debit or credit");
            }
            return { accountId: l.accountId, debit, credit };
        });
        const debitSum = lines.reduce((acc, l) => acc + l.debit, 0);
        const creditSum = lines.reduce((acc, l) => acc + l.credit, 0);
        // Allow small rounding differences for decimals
        const diff = Math.abs(debitSum - creditSum);
        if (diff > 0.0001) {
            throw new httpError_1.HttpError(400, `Double-entry mismatch: debit=${debitSum} credit=${creditSum}`);
        }
        const repoInput = {
            companyId,
            date: parsed.date,
            lines,
        };
        if (parsed.reference)
            repoInput.reference = parsed.reference;
        if (parsed.memo)
            repoInput.memo = parsed.memo;
        return finance_repository_1.financeRepository.createJournalEntry(repoInput);
    },
    async listJournalEntries(companyId, input) {
        return finance_repository_1.financeRepository.listJournalEntries({ companyId, ...input });
    },
    async trialBalance(companyId, input) {
        return finance_repository_1.financeRepository.trialBalance({ companyId, from: input.from, to: input.to });
    },
    async pnl(companyId, input) {
        return finance_repository_1.financeRepository.pnl({ companyId, from: input.from, to: input.to });
    },
    async listPayrollRuns(companyId, limit) {
        return payroll_repository_1.payrollRepository.listRuns(companyId, limit ?? 20);
    },
    async getPayrollRun(companyId, id) {
        const run = await payroll_repository_1.payrollRepository.getRun(companyId, id);
        if (!run)
            throw new httpError_1.HttpError(404, "Payroll run not found");
        return run;
    },
    async createPayrollRun(companyId, createdByUserId, input) {
        const parsed = payrollRunCreateSchema.parse(input);
        if (parsed.postToJournal && !parsed.postingAccounts) {
            throw new httpError_1.HttpError(400, "postingAccounts is required when postToJournal is true");
        }
        const computedLines = parsed.lines.map((l) => {
            const r = (0, payroll_engine_1.computePayrollEthiopia2026)({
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
        return payroll_repository_1.payrollRepository.createRun({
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
//# sourceMappingURL=finance.service.js.map