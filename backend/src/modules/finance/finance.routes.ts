import { Router } from "express";

import { financeController } from "./finance.controller";
import { requireAuth, requireRole } from "../../middleware/requireAuth";

export const financeRouter = Router();

const requireFinance = [requireAuth, requireRole("FINANCE", "ADMIN")];

financeRouter.get("/chart-of-accounts", ...requireFinance, (req, res, next) => {
  financeController.listChartOfAccounts(req, res).catch(next);
});

financeRouter.post("/chart-of-accounts", ...requireFinance, (req, res, next) => {
  financeController.createChartOfAccount(req, res).catch(next);
});

financeRouter.put("/chart-of-accounts/:id", ...requireFinance, (req, res, next) => {
  financeController.updateChartOfAccount(req, res).catch(next);
});

financeRouter.delete("/chart-of-accounts/:id", ...requireFinance, (req, res, next) => {
  financeController.deleteChartOfAccount(req, res).catch(next);
});

financeRouter.get("/journal-entries", ...requireFinance, (req, res, next) => {
  financeController.listJournalEntries(req, res).catch(next);
});

financeRouter.post("/journal-entries", ...requireFinance, (req, res, next) => {
  financeController.createJournalEntry(req, res).catch(next);
});

financeRouter.get("/reports/trial-balance", ...requireFinance, (req, res, next) => {
  financeController.trialBalance(req, res).catch(next);
});

financeRouter.get("/reports/pnl", ...requireFinance, (req, res, next) => {
  financeController.pnl(req, res).catch(next);
});

// Payroll (Finance)
financeRouter.get("/payroll/runs", ...requireFinance, (req, res, next) => {
  financeController.listPayrollRuns(req, res).catch(next);
});

financeRouter.get("/payroll/runs/:id", ...requireFinance, (req, res, next) => {
  financeController.getPayrollRun(req, res).catch(next);
});

financeRouter.post("/payroll/runs", ...requireFinance, (req, res, next) => {
  financeController.createPayrollRun(req, res).catch(next);
});

financeRouter.get("/payroll/runs/:id/exports/erca.csv", ...requireFinance, (req, res, next) => {
  financeController.exportPayrollErcaCsv(req, res).catch(next);
});

financeRouter.get("/payroll/runs/:id/exports/poessa.csv", ...requireFinance, (req, res, next) => {
  financeController.exportPayrollPoessaCsv(req, res).catch(next);
});

financeRouter.get("/payroll/runs/:id/exports/bank.csv", ...requireFinance, (req, res, next) => {
  financeController.exportPayrollBankCsv(req, res).catch(next);
});

