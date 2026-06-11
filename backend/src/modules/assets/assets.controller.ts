import type { Request, Response } from "express";

import { assetsService } from "./assets.service";

export const assetsController = {
  async listAssets(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await assetsService.listAssets(companyId);
    return res.json({ success: true, data });
  },

  async createAsset(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await assetsService.createAsset(companyId, req.body);
    return res.json({ success: true, data });
  },

  async listDepreciation(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const assetId = Number(req.params.id);
    const data = await assetsService.listDepreciationEntries(companyId, assetId);
    return res.json({ success: true, data });
  },

  async runDepreciation(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const assetId = Number(req.params.id);
    await assetsService.runDepreciation(companyId, assetId, req.body);
    return res.json({ success: true, data: { ok: true } });
  },

  async listMaintenance(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const assetId = Number(req.params.id);
    const data = await assetsService.listMaintenance(companyId, assetId);
    return res.json({ success: true, data });
  },

  async createMaintenance(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const assetId = Number(req.params.id);
    await assetsService.createMaintenance(companyId, assetId, req.body);
    return res.json({ success: true, data: { ok: true } });
  },
};

