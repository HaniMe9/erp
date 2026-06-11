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
  const bracket = PIT_2026_SCHEDULE_A.find((b) => ti >= b.from && (b.to == null ? true : ti <= b.to));
  const b = bracket ?? PIT_2026_SCHEDULE_A[PIT_2026_SCHEDULE_A.length - 1]!;
  const pit = Math.max(0, ti * b.rate - b.deduction);
  return round2(pit);
}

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

export function computePayrollEthiopia2026(i: PayrollEngineInputs): PayrollEngineResult {
  const baseSalary = clamp0(i.baseSalary);
  const taxableAllowances = clamp0(i.taxableAllowances);
  const nonTaxableAllowances = clamp0(i.nonTaxableAllowances);
  const overtime = clamp0(i.overtime);
  const bonus = clamp0(i.bonus);

  const totalGross = baseSalary + taxableAllowances + overtime + bonus;
  const pensionEE = baseSalary * 0.07;
  const pensionER = baseSalary * 0.11;
  const taxableIncome = Math.max(0, totalGross - pensionEE - nonTaxableAllowances);
  const pit = computePitScheduleA(taxableIncome);
  const netPay = Math.max(0, totalGross - pensionEE - pit);

  return {
    totalGross: round2(totalGross),
    pensionEE: round2(pensionEE),
    pensionER: round2(pensionER),
    taxableIncome: round2(taxableIncome),
    pit: round2(pit),
    netPay: round2(netPay),
    bankTransferRequired: netPay > 50000,
  };
}

