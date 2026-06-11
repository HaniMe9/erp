import type { Request, Response } from "express";

import { workflowService } from "./workflow.service";

export const workflowController = {
  async listApprovals(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const status = req.query.status ? String(req.query.status) : undefined;
    const input: { status?: string } = {};
    if (status) input.status = status;
    const data = await workflowService.listApprovals(companyId, input);
    return res.json({ success: true, data });
  },

  async createApproval(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    const userId = req.user?.userId;
    if (!companyId || !userId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await workflowService.createApproval(companyId, req.body, userId);
    return res.json({ success: true, data });
  },

  async approve(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    const userId = req.user?.userId;
    if (!companyId || !userId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const approvalId = Number(req.params.id);
    const data = await workflowService.approve(companyId, approvalId, userId, req.body);
    return res.json({ success: true, data });
  },

  async reject(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    const userId = req.user?.userId;
    if (!companyId || !userId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const approvalId = Number(req.params.id);
    const data = await workflowService.reject(companyId, approvalId, userId, req.body);
    return res.json({ success: true, data });
  },
};

