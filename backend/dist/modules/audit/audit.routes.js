"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.auditRouter = void 0;
const express_1 = require("express");
const requireAuth_1 = require("../../middleware/requireAuth");
const audit_controller_1 = require("./audit.controller");
exports.auditRouter = (0, express_1.Router)();
const requireAdmin = [requireAuth_1.requireAuth, (0, requireAuth_1.requireRole)("ADMIN")];
exports.auditRouter.get("/audit-logs", ...requireAdmin, (req, res, next) => {
    audit_controller_1.auditController.list(req, res).catch(next);
});
//# sourceMappingURL=audit.routes.js.map