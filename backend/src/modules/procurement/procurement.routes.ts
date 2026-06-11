import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/requireAuth";
import { procurementController } from "./procurement.controller";

export const procurementRouter = Router();

const requireProcurement = [requireAuth, requireRole("INVENTORY", "ADMIN")];

// Suppliers
procurementRouter.get("/suppliers", ...requireProcurement, (req, res, next) => {
  procurementController.listSuppliers(req, res).catch(next);
});
procurementRouter.post("/suppliers", ...requireProcurement, (req, res, next) => {
  procurementController.createSupplier(req, res).catch(next);
});

// Purchase Orders
procurementRouter.get("/purchase-orders", ...requireProcurement, (req, res, next) => {
  procurementController.listPurchaseOrders(req, res).catch(next);
});

procurementRouter.post("/purchase-orders", ...requireProcurement, (req, res, next) => {
  procurementController.createPurchaseOrder(req, res).catch(next);
});

procurementRouter.post("/purchase-orders/:id/send", ...requireProcurement, (req, res, next) => {
  procurementController.sendPurchaseOrder(req, res).catch(next);
});

procurementRouter.post("/purchase-orders/:id/receive", ...requireProcurement, (req, res, next) => {
  procurementController.receivePurchaseOrder(req, res).catch(next);
});

procurementRouter.post("/purchase-orders/:id/invoice", ...requireProcurement, (req, res, next) => {
  procurementController.invoicePurchaseOrder(req, res).catch(next);
});

