import type { Request, Response } from "express";

import { financeService } from "./finance.service";

const toCsv = (rows: Array<Array<string | number>>) => {
  const esc = (v: string) => {
    const needs = /[",\n]/.test(v);
    const s = v.replace(/"/g, '""');
    return needs ? `"${s}"` : s;
  };
  return rows.map((r) => r.map((c) => esc(String(c))).join(",")).join("\n");
};

export const financeController = {
  async listChartOfAccounts(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await financeService.listChartOfAccounts(companyId);
    return res.json({ success: true, data });
  },

  async createChartOfAccount(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await financeService.createChartOfAccount(companyId, req.body);
    return res.json({ success: true, data });
  },

  async updateChartOfAccount(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    const data = await financeService.updateChartOfAccount(companyId, id, req.body);
    return res.json({ success: true, data });
  },

  async deleteChartOfAccount(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    await financeService.deleteChartOfAccount(companyId, id);
    return res.json({ success: true, data: { deleted: true } });
  },

  async listJournalEntries(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const from = req.query.from ? String(req.query.from) : undefined;
    const to = req.query.to ? String(req.query.to) : undefined;
    const limit = req.query.limit ? Number(String(req.query.limit)) : undefined;

    const input: { from?: string; to?: string; limit?: number } = {};
    if (from) input.from = from;
    if (to) input.to = to;
    if (limit) input.limit = limit;

    const data = await financeService.listJournalEntries(companyId, input);
    return res.json({ success: true, data });
  },

  async createJournalEntry(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await financeService.createJournalEntry(companyId, req.body);
    return res.json({ success: true, data });
  },

  async trialBalance(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const from = String(req.query.from ?? "");
    const to = String(req.query.to ?? "");
    if (!from || !to) return res.status(400).json({ success: false, error: { message: "from and to are required" } });
    const data = await financeService.trialBalance(companyId, { from, to });
    return res.json({ success: true, data });
  },

  async pnl(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const from = String(req.query.from ?? "");
    const to = String(req.query.to ?? "");
    if (!from || !to) return res.status(400).json({ success: false, error: { message: "from and to are required" } });
    const data = await financeService.pnl(companyId, { from, to });
    return res.json({ success: true, data });
  },

  async listPayrollRuns(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const limit = req.query.limit ? Number(String(req.query.limit)) : undefined;
    const data = await financeService.listPayrollRuns(companyId, limit);
    return res.json({ success: true, data });
  },

  async getPayrollRun(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    const data = await financeService.getPayrollRun(companyId, id);
    return res.json({ success: true, data });
  },

  async createPayrollRun(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    const userId = req.user?.userId ?? null;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await financeService.createPayrollRun(companyId, userId, req.body);
    return res.json({ success: true, data });
  },

  async exportPayrollErcaCsv(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    const run = await financeService.getPayrollRun(companyId, id);

    const rows: Array<Array<string | number>> = [
      ["EmployeeCode", "EmployeeName", "TaxableIncome", "PIT"],
      ...run.lines.map((l) => [l.employeeCode, l.employeeName, l.taxableIncome, l.pit]),
    ];

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="ERCA_PIT_${run.periodYear}-${String(run.periodMonth).padStart(2, "0")}.csv"`);
    return res.send(toCsv(rows));
  },

  async exportPayrollPoessaCsv(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    const run = await financeService.getPayrollRun(companyId, id);

    const rows: Array<Array<string | number>> = [
      ["EmployeeCode", "EmployeeName", "BaseSalary", "PensionEE_7pct", "PensionER_11pct", "Total_18pct"],
      ...run.lines.map((l) => [l.employeeCode, l.employeeName, l.baseSalary, l.pensionEE, l.pensionER, l.pensionEE + l.pensionER]),
    ];

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="POESSA_${run.periodYear}-${String(run.periodMonth).padStart(2, "0")}.csv"`);
    return res.send(toCsv(rows));
  },

  async exportPayrollBankCsv(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    const run = await financeService.getPayrollRun(companyId, id);

    const rows: Array<Array<string | number>> = [
      ["EmployeeCode", "EmployeeName", "NetPay_ETB", "TransferRequiredOver50k"],
      ...run.lines.map((l) => [l.employeeCode, l.employeeName, l.netPay, l.bankTransferRequired ? "YES" : "NO"]),
    ];

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="BANK_${run.periodYear}-${String(run.periodMonth).padStart(2, "0")}.csv"`);
    return res.send(toCsv(rows));
  },
};

