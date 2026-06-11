"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assetsController = void 0;
const assets_service_1 = require("./assets.service");
exports.assetsController = {
    async listAssets(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await assets_service_1.assetsService.listAssets(companyId);
        return res.json({ success: true, data });
    },
    async createAsset(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await assets_service_1.assetsService.createAsset(companyId, req.body);
        return res.json({ success: true, data });
    },
    async listDepreciation(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const assetId = Number(req.params.id);
        const data = await assets_service_1.assetsService.listDepreciationEntries(companyId, assetId);
        return res.json({ success: true, data });
    },
    async runDepreciation(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const assetId = Number(req.params.id);
        await assets_service_1.assetsService.runDepreciation(companyId, assetId, req.body);
        return res.json({ success: true, data: { ok: true } });
    },
    async listMaintenance(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const assetId = Number(req.params.id);
        const data = await assets_service_1.assetsService.listMaintenance(companyId, assetId);
        return res.json({ success: true, data });
    },
    async createMaintenance(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const assetId = Number(req.params.id);
        await assets_service_1.assetsService.createMaintenance(companyId, assetId, req.body);
        return res.json({ success: true, data: { ok: true } });
    },
};
//# sourceMappingURL=assets.controller.js.map