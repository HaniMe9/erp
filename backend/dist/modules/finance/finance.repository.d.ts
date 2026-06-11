import type { AccountType, ChartOfAccountDto, JournalEntryDto, PnlReport, TrialBalanceReport } from "./finance.types";
export declare const financeRepository: {
    listChartOfAccounts(companyId: number): Promise<ChartOfAccountDto[]>;
    getChartOfAccount(companyId: number, id: number): Promise<ChartOfAccountDto | null>;
    createChartOfAccount(input: {
        companyId: number;
        code: string;
        name: string;
        type: AccountType;
    }): Promise<ChartOfAccountDto>;
    updateChartOfAccount(input: {
        companyId: number;
        id: number;
        code: string;
        name: string;
        type: AccountType;
    }): Promise<void>;
    deleteChartOfAccount(companyId: number, id: number): Promise<void>;
    listJournalEntries(input: {
        companyId: number;
        from?: string;
        to?: string;
        limit?: number;
    }): Promise<JournalEntryDto[]>;
    createJournalEntry(input: {
        companyId: number;
        date: string;
        reference?: string;
        memo?: string;
        lines: {
            accountId: number;
            debit: number;
            credit: number;
        }[];
    }): Promise<JournalEntryDto>;
    trialBalance(input: {
        companyId: number;
        from: string;
        to: string;
    }): Promise<TrialBalanceReport>;
    pnl(input: {
        companyId: number;
        from: string;
        to: string;
    }): Promise<PnlReport>;
};
//# sourceMappingURL=finance.repository.d.ts.map