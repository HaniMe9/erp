"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inventoryController = void 0;
const inventory_service_1 = require("./inventory.service");
exports.inventoryController = {
    async listItems(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await inventory_service_1.inventoryService.listItems(companyId);
        return res.json({ success: true, data });
    },
    async createItem(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await inventory_service_1.inventoryService.createItem(companyId, req.body);
        return res.json({ success: true, data });
    },
    async updateItem(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const id = Number(req.params.id);
        const data = await inventory_service_1.inventoryService.updateItem(companyId, id, req.body);
        return res.json({ success: true, data });
    },
    async deleteItem(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const id = Number(req.params.id);
        await inventory_service_1.inventoryService.deleteItem(companyId, id);
        return res.json({ success: true, data: { deleted: true } });
    },
    async listWarehouses(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await inventory_service_1.inventoryService.listWarehouses(companyId);
        return res.json({ success: true, data });
    },
    async createWarehouse(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await inventory_service_1.inventoryService.createWarehouse(companyId, req.body);
        return res.json({ success: true, data });
    },
    async updateWarehouse(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const id = Number(req.params.id);
        const data = await inventory_service_1.inventoryService.updateWarehouse(companyId, id, req.body);
        return res.json({ success: true, data });
    },
    async deleteWarehouse(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const id = Number(req.params.id);
        await inventory_service_1.inventoryService.deleteWarehouse(companyId, id);
        return res.json({ success: true, data: { deleted: true } });
    },
    async stockOverview(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const itemId = req.query.itemId ? Number(String(req.query.itemId)) : NaN;
        if (!itemId || Number.isNaN(itemId))
            return res.status(400).json({ success: false, error: { message: "itemId is required" } });
        const data = await inventory_service_1.inventoryService.stockOverview(companyId, itemId);
        return res.json({ success: true, data });
    },
    async listMovements(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const from = req.query.from ? String(req.query.from) : undefined;
        const to = req.query.to ? String(req.query.to) : undefined;
        const limit = req.query.limit ? Number(String(req.query.limit)) : undefined;
        const input = {};
        if (from)
            input.from = from;
        if (to)
            input.to = to;
        if (limit)
            input.limit = limit;
        const data = await inventory_service_1.inventoryService.listMovements(companyId, input);
        return res.json({ success: true, data });
    },
    async createMovement(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await inventory_service_1.inventoryService.createMovement(companyId, req.body);
        return res.json({ success: true, data });
    },
};
//# sourceMappingURL=inventory.controller.js.map