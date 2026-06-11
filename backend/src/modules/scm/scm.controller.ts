import type { Request, Response } from "express";

import { scmService } from "./scm.service";

export const scmController = {
  async listReorderRules(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await scmService.listReorderRules(companyId);
    return res.json({ success: true, data });
  },

  async createReorderRule(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await scmService.createReorderRule(companyId, req.body);
    return res.json({ success: true, data });
  },

  async deleteReorderRule(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    await scmService.deleteReorderRule(companyId, id);
    return res.json({ success: true, data: { deleted: true } });
  },

  async recommendations(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await scmService.recommendations(companyId);
    return res.json({ success: true, data });
  },
};

