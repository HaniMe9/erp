import type { Request, Response } from "express";
export declare const manufacturingController: {
    listBoms(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createBom(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listWorkOrders(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createWorkOrder(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    startWorkOrder(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    completeWorkOrder(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
};
//# sourceMappingURL=manufacturing.controller.d.ts.map