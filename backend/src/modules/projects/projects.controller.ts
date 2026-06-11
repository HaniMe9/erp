import type { Request, Response } from "express";

import { projectsService } from "./projects.service";

export const projectsController = {
  async listProjects(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const limit = req.query.limit ? Number(String(req.query.limit)) : undefined;
    const input: { limit?: number } = {};
    if (limit) input.limit = limit;
    const data = await projectsService.listProjects(companyId, input);
    return res.json({ success: true, data });
  },

  async createProject(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await projectsService.createProject(companyId, req.body);
    return res.json({ success: true, data });
  },

  async listTasks(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const projectId = Number(req.params.id);
    const data = await projectsService.listTasks(companyId, projectId);
    return res.json({ success: true, data });
  },

  async createTask(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const projectId = Number(req.params.id);
    const data = await projectsService.createTask(companyId, { ...req.body, projectId });
    return res.json({ success: true, data });
  },

  async listTimeEntries(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const taskId = Number(req.params.id);
    const limit = req.query.limit ? Number(String(req.query.limit)) : undefined;
    const input: { limit?: number } = {};
    if (limit) input.limit = limit;
    const data = await projectsService.listTimeEntries(companyId, taskId, input);
    return res.json({ success: true, data });
  },

  async createTimeEntry(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const taskId = Number(req.params.id);
    await projectsService.createTimeEntry(companyId, { ...req.body, taskId });
    return res.json({ success: true, data: { ok: true } });
  },
};

