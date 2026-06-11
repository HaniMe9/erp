import type { PayrollRunDto } from "./finance.types";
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
export declare const payrollRepository: {
    listRuns(companyId: number, limit?: number): Promise<PayrollRunHeaderRow[]>;
    getRun(companyId: number, id: number): Promise<PayrollRunDto | null>;
    createRun(input: {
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
    }): Promise<PayrollRunDto>;
};
export {};
//# sourceMappingURL=payroll.repository.d.ts.map