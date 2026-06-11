import type { Request, Response } from "express";
export declare const projectsController: {
    listProjects(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createProject(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listTasks(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createTask(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listTimeEntries(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createTimeEntry(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
};
//# sourceMappingURL=projects.controller.d.ts.map