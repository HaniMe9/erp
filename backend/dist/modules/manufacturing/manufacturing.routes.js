"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.manufacturingRouter = void 0;
const express_1 = require("express");
const manufacturing_controller_1 = require("./manufacturing.controller");
const requireAuth_1 = require("../../middleware/requireAuth");
exports.manufacturingRouter = (0, express_1.Router)();
const requireManufacturing = [requireAuth_1.requireAuth, (0, requireAuth_1.requireRole)("INVENTORY", "ADMIN")];
exports.manufacturingRouter.get("/boms", ...requireManufacturing, (req, res, next) => {
    manufacturing_controller_1.manufacturingController.listBoms(req, res).catch(next);
});
exports.manufacturingRouter.post("/boms", ...requireManufacturing, (req, res, next) => {
    manufacturing_controller_1.manufacturingController.createBom(req, res).catch(next);
});
exports.manufacturingRouter.get("/work-orders", ...requireManufacturing, (req, res, next) => {
    manufacturing_controller_1.manufacturingController.listWorkOrders(req, res).catch(next);
});
exports.manufacturingRouter.post("/work-orders", ...requireManufacturing, (req, res, next) => {
    manufacturing_controller_1.manufacturingController.createWorkOrder(req, res).catch(next);
});
exports.manufacturingRouter.post("/work-orders/:id/start", ...requireManufacturing, (req, res, next) => {
    manufacturing_controller_1.manufacturingController.startWorkOrder(req, res).catch(next);
});
exports.manufacturingRouter.post("/work-orders/:id/complete", ...requireManufacturing, (req, res, next) => {
    manufacturing_controller_1.manufacturingController.completeWorkOrder(req, res).catch(next);
});
//# sourceMappingURL=manufacturing.routes.js.map