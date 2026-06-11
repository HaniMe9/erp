import type { Request, Response } from "express";
export declare const inventoryController: {
    listItems(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createItem(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    updateItem(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    deleteItem(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listWarehouses(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createWarehouse(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    updateWarehouse(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    deleteWarehouse(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    stockOverview(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listMovements(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createMovement(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
};
//# sourceMappingURL=inventory.controller.d.ts.map