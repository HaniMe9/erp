import type { Request, Response } from "express";
export declare const assetsController: {
    listAssets(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createAsset(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listDepreciation(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    runDepreciation(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listMaintenance(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createMaintenance(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
};
//# sourceMappingURL=assets.controller.d.ts.map