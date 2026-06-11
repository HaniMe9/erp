"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assetsRouter = void 0;
const express_1 = require("express");
const requireAuth_1 = require("../../middleware/requireAuth");
const assets_controller_1 = require("./assets.controller");
exports.assetsRouter = (0, express_1.Router)();
const requireAssets = [requireAuth_1.requireAuth, (0, requireAuth_1.requireRole)("FINANCE", "ADMIN")];
exports.assetsRouter.get("/assets", ...requireAssets, (req, res, next) => {
    assets_controller_1.assetsController.listAssets(req, res).catch(next);
});
exports.assetsRouter.post("/assets", ...requireAssets, (req, res, next) => {
    assets_controller_1.assetsController.createAsset(req, res).catch(next);
});
exports.assetsRouter.get("/assets/:id/depreciation-entries", ...requireAssets, (req, res, next) => {
    assets_controller_1.assetsController.listDepreciation(req, res).catch(next);
});
exports.assetsRouter.post("/assets/:id/depreciate", ...requireAssets, (req, res, next) => {
    assets_controller_1.assetsController.runDepreciation(req, res).catch(next);
});
exports.assetsRouter.get("/assets/:id/maintenance", ...requireAssets, (req, res, next) => {
    assets_controller_1.assetsController.listMaintenance(req, res).catch(next);
});
exports.assetsRouter.post("/assets/:id/maintenance", ...requireAssets, (req, res, next) => {
    assets_controller_1.assetsController.createMaintenance(req, res).catch(next);
});
//# sourceMappingURL=assets.routes.js.map