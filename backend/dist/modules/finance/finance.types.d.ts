export type AccountType = "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE";
export type ChartOfAccountDto = {
    id: number;
    companyId: number;
    code: string;
    name: string;
    type: AccountType;
};
export type JournalLineInput = {
    accountId: number;
    debit: number;
    credit: number;
};
export type JournalLineDto = {
    id: number;
    accountId: number;
    debit: number;
    credit: number;
};
export type JournalEntryInput = {
    date: string;
    reference?: string;
    memo?: string;
    lines: JournalLineInput[];
};
export type JournalEntryDto = {
    id: number;
    companyId: number;
    date: string;
    reference: string | null;
    memo: string | null;
    lines: JournalLineDto[];
};
export type TrialBalanceRow = {
    accountId: number;
    code: string;
    name: string;
    type: AccountType;
    debitTotal: number;
    creditTotal: number;
};
export type TrialBalanceReport = {
    from: string;
    to: string;
    rows: TrialBalanceRow[];
};
export type PnlReport = {
    from: string;
    to: string;
    revenueTotal: number;
    expenseTotal: number;
    netProfit: number;
};
export type PayrollRunLineInput = {
    employeeId: number;
    baseSalary: number;
    taxableAllowances: number;
    nonTaxableAllowances: number;
    overtime: number;
    bonus: number;
};
export type PayrollRunCreateInput = {
    periodYear: number;
    periodMonth: number;
    runDate: string;
    notes?: string;
    postToJournal?: boolean;
    postingAccounts?: {
        salaryExpenseAccountId: number;
        accruedWagesAccountId: number;
        incomeTaxPayableAccountId: number;
        pensionPayableAccountId: number;
    };
    lines: PayrollRunLineInput[];
};
export type PayrollRunLineDto = {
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
export type PayrollRunDto = {
    id: number;
    companyId: number;
    periodYear: number;
    periodMonth: number;
    runDate: string;
    notes: string | null;
    journalEntryId: number | null;
    createdAt: string;
    lines: PayrollRunLineDto[];
};
//# sourceMappingURL=finance.types.d.ts.map