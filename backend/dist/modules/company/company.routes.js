"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.companyRouter = void 0;
const express_1 = require("express");
const requireAuth_1 = require("../../middleware/requireAuth");
const company_controller_1 = require("./company.controller");
exports.companyRouter = (0, express_1.Router)();
exports.companyRouter.get("/settings", requireAuth_1.requireAuth, (req, res, next) => {
    company_controller_1.companyController.getSettings(req, res).catch(next);
});
exports.companyRouter.put("/settings", requireAuth_1.requireAuth, (0, requireAuth_1.requireRole)("ADMIN"), (req, res, next) => {
    company_controller_1.companyController.updateSettings(req, res).catch(next);
});
//# sourceMappingURL=company.routes.js.map