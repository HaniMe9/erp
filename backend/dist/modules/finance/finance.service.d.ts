import type { ChartOfAccountDto, JournalEntryDto, TrialBalanceReport, PnlReport, PayrollRunDto } from "./finance.types";
export declare const financeService: {
    listChartOfAccounts(companyId: number): Promise<ChartOfAccountDto[]>;
    createChartOfAccount(companyId: number, input: unknown): Promise<ChartOfAccountDto>;
    updateChartOfAccount(companyId: number, id: number, input: unknown): Promise<ChartOfAccountDto>;
    deleteChartOfAccount(companyId: number, id: number): Promise<void>;
    createJournalEntry(companyId: number, input: unknown): Promise<JournalEntryDto>;
    listJournalEntries(companyId: number, input: {
        from?: string;
        to?: string;
        limit?: number;
    }): Promise<JournalEntryDto[]>;
    trialBalance(companyId: number, input: {
        from: string;
        to: string;
    }): Promise<TrialBalanceReport>;
    pnl(companyId: number, input: {
        from: string;
        to: string;
    }): Promise<PnlReport>;
    listPayrollRuns(companyId: number, limit?: number): Promise<{
        id: number;
        companyId: number;
        periodYear: number;
        periodMonth: number;
        runDate: string;
        notes: string | null;
        journalEntryId: number | null;
        createdAt: string;
    }[]>;
    getPayrollRun(companyId: number, id: number): Promise<PayrollRunDto>;
    createPayrollRun(companyId: number, createdByUserId: number | null, input: unknown): Promise<PayrollRunDto>;
};
//# sourceMappingURL=finance.service.d.ts.map