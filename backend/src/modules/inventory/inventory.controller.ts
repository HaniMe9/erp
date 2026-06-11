import type { Request, Response } from "express";

import { inventoryService } from "./inventory.service";

export const inventoryController = {
  async listItems(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await inventoryService.listItems(companyId);
    return res.json({ success: true, data });
  },

  async createItem(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await inventoryService.createItem(companyId, req.body);
    return res.json({ success: true, data });
  },

  async updateItem(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    const data = await inventoryService.updateItem(companyId, id, req.body);
    return res.json({ success: true, data });
  },

  async deleteItem(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    await inventoryService.deleteItem(companyId, id);
    return res.json({ success: true, data: { deleted: true } });
  },

  async listWarehouses(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await inventoryService.listWarehouses(companyId);
    return res.json({ success: true, data });
  },

  async createWarehouse(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await inventoryService.createWarehouse(companyId, req.body);
    return res.json({ success: true, data });
  },

  async updateWarehouse(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    const data = await inventoryService.updateWarehouse(companyId, id, req.body);
    return res.json({ success: true, data });
  },

  async deleteWarehouse(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    await inventoryService.deleteWarehouse(companyId, id);
    return res.json({ success: true, data: { deleted: true } });
  },

  async stockOverview(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const itemId = req.query.itemId ? Number(String(req.query.itemId)) : NaN;
    if (!itemId || Number.isNaN(itemId)) return res.status(400).json({ success: false, error: { message: "itemId is required" } });
    const data = await inventoryService.stockOverview(companyId, itemId);
    return res.json({ success: true, data });
  },

  async listMovements(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const from = req.query.from ? String(req.query.from) : undefined;
    const to = req.query.to ? String(req.query.to) : undefined;
    const limit = req.query.limit ? Number(String(req.query.limit)) : undefined;
    const input: { from?: string; to?: string; limit?: number } = {};
    if (from) input.from = from;
    if (to) input.to = to;
    if (limit) input.limit = limit;
    const data = await inventoryService.listMovements(companyId, input);
    return res.json({ success: true, data });
  },

  async createMovement(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await inventoryService.createMovement(companyId, req.body);
    return res.json({ success: true, data });
  },
};

