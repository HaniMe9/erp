"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.procurementRouter = void 0;
const express_1 = require("express");
const requireAuth_1 = require("../../middleware/requireAuth");
const procurement_controller_1 = require("./procurement.controller");
exports.procurementRouter = (0, express_1.Router)();
const requireProcurement = [requireAuth_1.requireAuth, (0, requireAuth_1.requireRole)("INVENTORY", "ADMIN")];
// Suppliers
exports.procurementRouter.get("/suppliers", ...requireProcurement, (req, res, next) => {
    procurement_controller_1.procurementController.listSuppliers(req, res).catch(next);
});
exports.procurementRouter.post("/suppliers", ...requireProcurement, (req, res, next) => {
    procurement_controller_1.procurementController.createSupplier(req, res).catch(next);
});
// Purchase Orders
exports.procurementRouter.get("/purchase-orders", ...requireProcurement, (req, res, next) => {
    procurement_controller_1.procurementController.listPurchaseOrders(req, res).catch(next);
});
exports.procurementRouter.post("/purchase-orders", ...requireProcurement, (req, res, next) => {
    procurement_controller_1.procurementController.createPurchaseOrder(req, res).catch(next);
});
exports.procurementRouter.post("/purchase-orders/:id/send", ...requireProcurement, (req, res, next) => {
    procurement_controller_1.procurementController.sendPurchaseOrder(req, res).catch(next);
});
exports.procurementRouter.post("/purchase-orders/:id/receive", ...requireProcurement, (req, res, next) => {
    procurement_controller_1.procurementController.receivePurchaseOrder(req, res).catch(next);
});
exports.procurementRouter.post("/purchase-orders/:id/invoice", ...requireProcurement, (req, res, next) => {
    procurement_controller_1.procurementController.invoicePurchaseOrder(req, res).catch(next);
});
//# sourceMappingURL=procurement.routes.js.map