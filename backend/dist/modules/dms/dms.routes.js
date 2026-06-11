"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dmsRouter = void 0;
const express_1 = require("express");
const requireAuth_1 = require("../../middleware/requireAuth");
const dms_controller_1 = require("./dms.controller");
exports.dmsRouter = (0, express_1.Router)();
const requireDms = [
    requireAuth_1.requireAuth,
    (0, requireAuth_1.requireRole)("ADMIN", "FINANCE", "HR", "SALES", "INVENTORY", "EMPLOYEE"),
];
exports.dmsRouter.get("/documents", ...requireDms, (req, res, next) => {
    dms_controller_1.dmsController.listDocuments(req, res).catch(next);
});
exports.dmsRouter.post("/documents", ...requireDms, (req, res, next) => {
    dms_controller_1.dmsController.createDocument(req, res).catch(next);
});
exports.dmsRouter.get("/documents/:id/versions", ...requireDms, (req, res, next) => {
    dms_controller_1.dmsController.listVersions(req, res).catch(next);
});
exports.dmsRouter.post("/documents/:id/versions", ...requireDms, (req, res, next) => {
    dms_controller_1.dmsController.createVersion(req, res).catch(next);
});
//# sourceMappingURL=dms.routes.js.map