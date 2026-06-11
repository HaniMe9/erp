"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.salesRouter = void 0;
const express_1 = require("express");
const sales_controller_1 = require("./sales.controller");
const requireAuth_1 = require("../../middleware/requireAuth");
exports.salesRouter = (0, express_1.Router)();
const requireSales = [requireAuth_1.requireAuth, (0, requireAuth_1.requireRole)("SALES", "ADMIN")];
exports.salesRouter.get("/leads", ...requireSales, (req, res, next) => {
    sales_controller_1.salesController.listLeads(req, res).catch(next);
});
exports.salesRouter.post("/leads", ...requireSales, (req, res, next) => {
    sales_controller_1.salesController.createLead(req, res).catch(next);
});
exports.salesRouter.post("/leads/:id/convert", ...requireSales, (req, res, next) => {
    sales_controller_1.salesController.convertLead(req, res).catch(next);
});
exports.salesRouter.get("/customers", ...requireSales, (req, res, next) => {
    sales_controller_1.salesController.listCustomers(req, res).catch(next);
});
exports.salesRouter.get("/orders", ...requireSales, (req, res, next) => {
    sales_controller_1.salesController.listSalesOrders(req, res).catch(next);
});
exports.salesRouter.post("/orders", ...requireSales, (req, res, next) => {
    sales_controller_1.salesController.createSalesOrder(req, res).catch(next);
});
exports.salesRouter.post("/orders/:id/confirm", ...requireSales, (req, res, next) => {
    sales_controller_1.salesController.confirmOrder(req, res).catch(next);
});
exports.salesRouter.post("/orders/:id/fulfill", ...requireSales, (req, res, next) => {
    sales_controller_1.salesController.fulfillOrder(req, res).catch(next);
});
exports.salesRouter.post("/orders/:id/invoice", ...requireSales, (req, res, next) => {
    sales_controller_1.salesController.invoiceOrder(req, res).catch(next);
});
//# sourceMappingURL=sales.routes.js.map