"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.salesController = void 0;
const sales_service_1 = require("./sales.service");
exports.salesController = {
    async listLeads(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await sales_service_1.salesService.listLeads(companyId);
        return res.json({ success: true, data });
    },
    async createLead(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await sales_service_1.salesService.createLead(companyId, req.body);
        return res.json({ success: true, data });
    },
    async convertLead(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const leadId = Number(req.params.id);
        const data = await sales_service_1.salesService.convertLead(companyId, leadId);
        return res.json({ success: true, data });
    },
    async listCustomers(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await sales_service_1.salesService.listCustomers(companyId);
        return res.json({ success: true, data });
    },
    async createSalesOrder(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await sales_service_1.salesService.createSalesOrder(companyId, req.body);
        return res.json({ success: true, data });
    },
    async listSalesOrders(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const limit = req.query.limit ? Number(String(req.query.limit)) : undefined;
        const input = {};
        if (limit)
            input.limit = limit;
        const data = await sales_service_1.salesService.listSalesOrders(companyId, input);
        return res.json({ success: true, data });
    },
    async confirmOrder(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const orderId = Number(req.params.id);
        const data = await sales_service_1.salesService.confirmOrder(companyId, orderId);
        return res.json({ success: true, data });
    },
    async fulfillOrder(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const orderId = Number(req.params.id);
        const data = await sales_service_1.salesService.fulfillOrder(companyId, orderId);
        return res.json({ success: true, data });
    },
    async invoiceOrder(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const orderId = Number(req.params.id);
        const data = await sales_service_1.salesService.invoiceOrder(companyId, orderId);
        return res.json({ success: true, data });
    },
};
//# sourceMappingURL=sales.controller.js.map