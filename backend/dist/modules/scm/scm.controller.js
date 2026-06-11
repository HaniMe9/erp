"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scmController = void 0;
const scm_service_1 = require("./scm.service");
exports.scmController = {
    async listReorderRules(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await scm_service_1.scmService.listReorderRules(companyId);
        return res.json({ success: true, data });
    },
    async createReorderRule(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await scm_service_1.scmService.createReorderRule(companyId, req.body);
        return res.json({ success: true, data });
    },
    async deleteReorderRule(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const id = Number(req.params.id);
        await scm_service_1.scmService.deleteReorderRule(companyId, id);
        return res.json({ success: true, data: { deleted: true } });
    },
    async recommendations(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await scm_service_1.scmService.recommendations(companyId);
        return res.json({ success: true, data });
    },
};
//# sourceMappingURL=scm.controller.js.map