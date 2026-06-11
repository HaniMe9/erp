"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.procurementController = void 0;
const procurement_service_1 = require("./procurement.service");
exports.procurementController = {
    async listSuppliers(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await procurement_service_1.procurementService.listSuppliers(companyId);
        return res.json({ success: true, data });
    },
    async createSupplier(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await procurement_service_1.procurementService.createSupplier(companyId, req.body);
        return res.json({ success: true, data });
    },
    async listPurchaseOrders(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const limit = req.query.limit ? Number(String(req.query.limit)) : undefined;
        const input = {};
        if (limit)
            input.limit = limit;
        const data = await procurement_service_1.procurementService.listPurchaseOrders(companyId, input);
        return res.json({ success: true, data });
    },
    async createPurchaseOrder(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await procurement_service_1.procurementService.createPurchaseOrder(companyId, req.body);
        return res.json({ success: true, data });
    },
    async sendPurchaseOrder(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const orderId = Number(req.params.id);
        const data = await procurement_service_1.procurementService.sendOrder(companyId, orderId);
        return res.json({ success: true, data });
    },
    async receivePurchaseOrder(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const orderId = Number(req.params.id);
        const data = await procurement_service_1.procurementService.receiveOrder(companyId, orderId);
        return res.json({ success: true, data });
    },
    async invoicePurchaseOrder(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const orderId = Number(req.params.id);
        const data = await procurement_service_1.procurementService.invoiceOrder(companyId, orderId);
        return res.json({ success: true, data });
    },
};
//# sourceMappingURL=procurement.controller.js.map