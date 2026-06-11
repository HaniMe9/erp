import type { Request, Response } from "express";

import { manufacturingService } from "./manufacturing.service";

export const manufacturingController = {
  async listBoms(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await manufacturingService.listBoms(companyId);
    return res.json({ success: true, data });
  },

  async createBom(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await manufacturingService.createBom(companyId, req.body);
    return res.json({ success: true, data });
  },

  async listWorkOrders(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const limit = req.query.limit ? Number(String(req.query.limit)) : undefined;
    const input: { limit?: number } = {};
    if (limit) input.limit = limit;
    const data = await manufacturingService.listWorkOrders(companyId, input);
    return res.json({ success: true, data });
  },

  async createWorkOrder(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await manufacturingService.createWorkOrder(companyId, req.body);
    return res.json({ success: true, data });
  },

  async startWorkOrder(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    const data = await manufacturingService.startWorkOrder(companyId, id);
    return res.json({ success: true, data });
  },

  async completeWorkOrder(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    const data = await manufacturingService.completeWorkOrder(companyId, id);
    return res.json({ success: true, data });
  },
};

