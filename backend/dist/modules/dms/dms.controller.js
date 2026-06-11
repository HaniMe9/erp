"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dmsController = void 0;
const dms_service_1 = require("./dms.service");
exports.dmsController = {
    async listDocuments(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const entityType = req.query.entityType ? String(req.query.entityType) : "";
        const entityId = req.query.entityId ? Number(String(req.query.entityId)) : NaN;
        const data = await dms_service_1.dmsService.listDocuments(companyId, { entityType, entityId });
        return res.json({ success: true, data });
    },
    async createDocument(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await dms_service_1.dmsService.createDocument(companyId, req.body);
        return res.json({ success: true, data });
    },
    async listVersions(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const documentId = Number(req.params.id);
        const data = await dms_service_1.dmsService.listVersions(companyId, documentId);
        return res.json({ success: true, data });
    },
    async createVersion(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const documentId = Number(req.params.id);
        await dms_service_1.dmsService.createVersion(companyId, documentId, req.body);
        return res.json({ success: true, data: { ok: true } });
    },
};
//# sourceMappingURL=dms.controller.js.map