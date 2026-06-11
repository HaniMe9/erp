import type { Request, Response } from "express";
export declare const dmsController: {
    listDocuments(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createDocument(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listVersions(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createVersion(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
};
//# sourceMappingURL=dms.controller.d.ts.map