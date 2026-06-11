import type { Request, Response } from "express";
export declare const procurementController: {
    listSuppliers(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createSupplier(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listPurchaseOrders(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createPurchaseOrder(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    sendPurchaseOrder(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    receivePurchaseOrder(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    invoicePurchaseOrder(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
};
//# sourceMappingURL=procurement.controller.d.ts.map