export type PayrollEngineInputs = {
    baseSalary: number;
    taxableAllowances: number;
    nonTaxableAllowances: number;
    overtime: number;
    bonus: number;
};
export type PayrollEngineResult = {
    totalGross: number;
    pensionEE: number;
    pensionER: number;
    taxableIncome: number;
    pit: number;
    netPay: number;
    bankTransferRequired: boolean;
};
export declare function computePayrollEthiopia2026(i: PayrollEngineInputs): PayrollEngineResult;
//# sourceMappingURL=payroll.engine.d.ts.map