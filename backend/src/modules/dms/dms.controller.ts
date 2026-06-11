import type { Request, Response } from "express";

import { dmsService } from "./dms.service";

export const dmsController = {
  async listDocuments(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const entityType = req.query.entityType ? String(req.query.entityType) : "";
    const entityId = req.query.entityId ? Number(String(req.query.entityId)) : NaN;
    const data = await dmsService.listDocuments(companyId, { entityType, entityId });
    return res.json({ success: true, data });
  },

  async createDocument(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await dmsService.createDocument(companyId, req.body);
    return res.json({ success: true, data });
  },

  async listVersions(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const documentId = Number(req.params.id);
    const data = await dmsService.listVersions(companyId, documentId);
    return res.json({ success: true, data });
  },

  async createVersion(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const documentId = Number(req.params.id);
    await dmsService.createVersion(companyId, documentId, req.body);
    return res.json({ success: true, data: { ok: true } });
  },
};

