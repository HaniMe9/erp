import type { Request, Response } from "express";
export declare const financeController: {
    listChartOfAccounts(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createChartOfAccount(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    updateChartOfAccount(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    deleteChartOfAccount(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listJournalEntries(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createJournalEntry(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    trialBalance(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    pnl(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listPayrollRuns(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    getPayrollRun(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createPayrollRun(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    exportPayrollErcaCsv(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    exportPayrollPoessaCsv(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    exportPayrollBankCsv(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
};
//# sourceMappingURL=finance.controller.d.ts.map