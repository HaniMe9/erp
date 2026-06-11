import type { Request, Response } from "express";
export declare const workflowController: {
    listApprovals(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createApproval(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    approve(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    reject(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
};
//# sourceMappingURL=workflow.controller.d.ts.map