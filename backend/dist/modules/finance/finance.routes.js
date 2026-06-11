"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.financeRouter = void 0;
const express_1 = require("express");
const finance_controller_1 = require("./finance.controller");
const requireAuth_1 = require("../../middleware/requireAuth");
exports.financeRouter = (0, express_1.Router)();
const requireFinance = [requireAuth_1.requireAuth, (0, requireAuth_1.requireRole)("FINANCE", "ADMIN")];
exports.financeRouter.get("/chart-of-accounts", ...requireFinance, (req, res, next) => {
    finance_controller_1.financeController.listChartOfAccounts(req, res).catch(next);
});
exports.financeRouter.post("/chart-of-accounts", ...requireFinance, (req, res, next) => {
    finance_controller_1.financeController.createChartOfAccount(req, res).catch(next);
});
exports.financeRouter.put("/chart-of-accounts/:id", ...requireFinance, (req, res, next) => {
    finance_controller_1.financeController.updateChartOfAccount(req, res).catch(next);
});
exports.financeRouter.delete("/chart-of-accounts/:id", ...requireFinance, (req, res, next) => {
    finance_controller_1.financeController.deleteChartOfAccount(req, res).catch(next);
});
exports.financeRouter.get("/journal-entries", ...requireFinance, (req, res, next) => {
    finance_controller_1.financeController.listJournalEntries(req, res).catch(next);
});
exports.financeRouter.post("/journal-entries", ...requireFinance, (req, res, next) => {
    finance_controller_1.financeController.createJournalEntry(req, res).catch(next);
});
exports.financeRouter.get("/reports/trial-balance", ...requireFinance, (req, res, next) => {
    finance_controller_1.financeController.trialBalance(req, res).catch(next);
});
exports.financeRouter.get("/reports/pnl", ...requireFinance, (req, res, next) => {
    finance_controller_1.financeController.pnl(req, res).catch(next);
});
// Payroll (Finance)
exports.financeRouter.get("/payroll/runs", ...requireFinance, (req, res, next) => {
    finance_controller_1.financeController.listPayrollRuns(req, res).catch(next);
});
exports.financeRouter.get("/payroll/runs/:id", ...requireFinance, (req, res, next) => {
    finance_controller_1.financeController.getPayrollRun(req, res).catch(next);
});
exports.financeRouter.post("/payroll/runs", ...requireFinance, (req, res, next) => {
    finance_controller_1.financeController.createPayrollRun(req, res).catch(next);
});
exports.financeRouter.get("/payroll/runs/:id/exports/erca.csv", ...requireFinance, (req, res, next) => {
    finance_controller_1.financeController.exportPayrollErcaCsv(req, res).catch(next);
});
exports.financeRouter.get("/payroll/runs/:id/exports/poessa.csv", ...requireFinance, (req, res, next) => {
    finance_controller_1.financeController.exportPayrollPoessaCsv(req, res).catch(next);
});
exports.financeRouter.get("/payroll/runs/:id/exports/bank.csv", ...requireFinance, (req, res, next) => {
    finance_controller_1.financeController.exportPayrollBankCsv(req, res).catch(next);
});
//# sourceMappingURL=finance.routes.js.map