"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workflowRouter = void 0;
const express_1 = require("express");
const requireAuth_1 = require("../../middleware/requireAuth");
const workflow_controller_1 = require("./workflow.controller");
exports.workflowRouter = (0, express_1.Router)();
const requireAdmin = [requireAuth_1.requireAuth, (0, requireAuth_1.requireRole)("ADMIN")];
exports.workflowRouter.get("/approvals", ...requireAdmin, (req, res, next) => {
    workflow_controller_1.workflowController.listApprovals(req, res).catch(next);
});
exports.workflowRouter.post("/approvals", ...requireAdmin, (req, res, next) => {
    workflow_controller_1.workflowController.createApproval(req, res).catch(next);
});
exports.workflowRouter.post("/approvals/:id/approve", ...requireAdmin, (req, res, next) => {
    workflow_controller_1.workflowController.approve(req, res).catch(next);
});
exports.workflowRouter.post("/approvals/:id/reject", ...requireAdmin, (req, res, next) => {
    workflow_controller_1.workflowController.reject(req, res).catch(next);
});
//# sourceMappingURL=workflow.routes.js.map