"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.manufacturingController = void 0;
const manufacturing_service_1 = require("./manufacturing.service");
exports.manufacturingController = {
    async listBoms(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await manufacturing_service_1.manufacturingService.listBoms(companyId);
        return res.json({ success: true, data });
    },
    async createBom(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await manufacturing_service_1.manufacturingService.createBom(companyId, req.body);
        return res.json({ success: true, data });
    },
    async listWorkOrders(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const limit = req.query.limit ? Number(String(req.query.limit)) : undefined;
        const input = {};
        if (limit)
            input.limit = limit;
        const data = await manufacturing_service_1.manufacturingService.listWorkOrders(companyId, input);
        return res.json({ success: true, data });
    },
    async createWorkOrder(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await manufacturing_service_1.manufacturingService.createWorkOrder(companyId, req.body);
        return res.json({ success: true, data });
    },
    async startWorkOrder(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const id = Number(req.params.id);
        const data = await manufacturing_service_1.manufacturingService.startWorkOrder(companyId, id);
        return res.json({ success: true, data });
    },
    async completeWorkOrder(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const id = Number(req.params.id);
        const data = await manufacturing_service_1.manufacturingService.completeWorkOrder(companyId, id);
        return res.json({ success: true, data });
    },
};
//# sourceMappingURL=manufacturing.controller.js.map