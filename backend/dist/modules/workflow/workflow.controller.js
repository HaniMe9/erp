"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workflowController = void 0;
const workflow_service_1 = require("./workflow.service");
exports.workflowController = {
    async listApprovals(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const status = req.query.status ? String(req.query.status) : undefined;
        const input = {};
        if (status)
            input.status = status;
        const data = await workflow_service_1.workflowService.listApprovals(companyId, input);
        return res.json({ success: true, data });
    },
    async createApproval(req, res) {
        const companyId = req.user?.companyId;
        const userId = req.user?.userId;
        if (!companyId || !userId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await workflow_service_1.workflowService.createApproval(companyId, req.body, userId);
        return res.json({ success: true, data });
    },
    async approve(req, res) {
        const companyId = req.user?.companyId;
        const userId = req.user?.userId;
        if (!companyId || !userId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const approvalId = Number(req.params.id);
        const data = await workflow_service_1.workflowService.approve(companyId, approvalId, userId, req.body);
        return res.json({ success: true, data });
    },
    async reject(req, res) {
        const companyId = req.user?.companyId;
        const userId = req.user?.userId;
        if (!companyId || !userId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const approvalId = Number(req.params.id);
        const data = await workflow_service_1.workflowService.reject(companyId, approvalId, userId, req.body);
        return res.json({ success: true, data });
    },
};
//# sourceMappingURL=workflow.controller.js.map