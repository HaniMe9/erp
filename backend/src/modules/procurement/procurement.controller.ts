import type { Request, Response } from "express";

import { procurementService } from "./procurement.service";

export const procurementController = {
  async listSuppliers(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await procurementService.listSuppliers(companyId);
    return res.json({ success: true, data });
  },

  async createSupplier(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await procurementService.createSupplier(companyId, req.body);
    return res.json({ success: true, data });
  },

  async listPurchaseOrders(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const limit = req.query.limit ? Number(String(req.query.limit)) : undefined;
    const input: { limit?: number } = {};
    if (limit) input.limit = limit;
    const data = await procurementService.listPurchaseOrders(companyId, input);
    return res.json({ success: true, data });
  },

  async createPurchaseOrder(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await procurementService.createPurchaseOrder(companyId, req.body);
    return res.json({ success: true, data });
  },

  async sendPurchaseOrder(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const orderId = Number(req.params.id);
    const data = await procurementService.sendOrder(companyId, orderId);
    return res.json({ success: true, data });
  },

  async receivePurchaseOrder(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const orderId = Number(req.params.id);
    const data = await procurementService.receiveOrder(companyId, orderId);
    return res.json({ success: true, data });
  },

  async invoicePurchaseOrder(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const orderId = Number(req.params.id);
    const data = await procurementService.invoiceOrder(companyId, orderId);
    return res.json({ success: true, data });
  },
};

