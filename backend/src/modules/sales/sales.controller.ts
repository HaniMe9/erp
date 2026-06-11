import type { Request, Response } from "express";

import { salesService } from "./sales.service";

export const salesController = {
  async listLeads(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await salesService.listLeads(companyId);
    return res.json({ success: true, data });
  },

  async createLead(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await salesService.createLead(companyId, req.body);
    return res.json({ success: true, data });
  },

  async convertLead(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const leadId = Number(req.params.id);
    const data = await salesService.convertLead(companyId, leadId);
    return res.json({ success: true, data });
  },

  async listCustomers(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await salesService.listCustomers(companyId);
    return res.json({ success: true, data });
  },

  async createSalesOrder(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await salesService.createSalesOrder(companyId, req.body);
    return res.json({ success: true, data });
  },

  async listSalesOrders(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const limit = req.query.limit ? Number(String(req.query.limit)) : undefined;
    const input: { limit?: number } = {};
    if (limit) input.limit = limit;
    const data = await salesService.listSalesOrders(companyId, input);
    return res.json({ success: true, data });
  },

  async confirmOrder(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const orderId = Number(req.params.id);
    const data = await salesService.confirmOrder(companyId, orderId);
    return res.json({ success: true, data });
  },

  async fulfillOrder(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const orderId = Number(req.params.id);
    const data = await salesService.fulfillOrder(companyId, orderId);
    return res.json({ success: true, data });
  },

  async invoiceOrder(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const orderId = Number(req.params.id);
    const data = await salesService.invoiceOrder(companyId, orderId);
    return res.json({ success: true, data });
  },
};

