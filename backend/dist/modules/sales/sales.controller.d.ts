import type { Request, Response } from "express";
export declare const salesController: {
    listLeads(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createLead(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    convertLead(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listCustomers(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createSalesOrder(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listSalesOrders(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    confirmOrder(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    fulfillOrder(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    invoiceOrder(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
};
//# sourceMappingURL=sales.controller.d.ts.map