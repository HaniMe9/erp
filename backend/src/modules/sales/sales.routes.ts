import { Router } from "express";

import { salesController } from "./sales.controller";
import { requireAuth, requireRole } from "../../middleware/requireAuth";

export const salesRouter = Router();

const requireSales = [requireAuth, requireRole("SALES", "ADMIN")];

salesRouter.get("/leads", ...requireSales, (req, res, next) => {
  salesController.listLeads(req, res).catch(next);
});
salesRouter.post("/leads", ...requireSales, (req, res, next) => {
  salesController.createLead(req, res).catch(next);
});
salesRouter.post("/leads/:id/convert", ...requireSales, (req, res, next) => {
  salesController.convertLead(req, res).catch(next);
});

salesRouter.get("/customers", ...requireSales, (req, res, next) => {
  salesController.listCustomers(req, res).catch(next);
});

salesRouter.get("/orders", ...requireSales, (req, res, next) => {
  salesController.listSalesOrders(req, res).catch(next);
});
salesRouter.post("/orders", ...requireSales, (req, res, next) => {
  salesController.createSalesOrder(req, res).catch(next);
});
salesRouter.post("/orders/:id/confirm", ...requireSales, (req, res, next) => {
  salesController.confirmOrder(req, res).catch(next);
});
salesRouter.post("/orders/:id/fulfill", ...requireSales, (req, res, next) => {
  salesController.fulfillOrder(req, res).catch(next);
});
salesRouter.post("/orders/:id/invoice", ...requireSales, (req, res, next) => {
  salesController.invoiceOrder(req, res).catch(next);
});

