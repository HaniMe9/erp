import { Router } from "express";

import { manufacturingController } from "./manufacturing.controller";
import { requireAuth, requireRole } from "../../middleware/requireAuth";

export const manufacturingRouter = Router();

const requireManufacturing = [requireAuth, requireRole("INVENTORY", "ADMIN")];

manufacturingRouter.get("/boms", ...requireManufacturing, (req, res, next) => {
  manufacturingController.listBoms(req, res).catch(next);
});

manufacturingRouter.post("/boms", ...requireManufacturing, (req, res, next) => {
  manufacturingController.createBom(req, res).catch(next);
});

manufacturingRouter.get("/work-orders", ...requireManufacturing, (req, res, next) => {
  manufacturingController.listWorkOrders(req, res).catch(next);
});

manufacturingRouter.post("/work-orders", ...requireManufacturing, (req, res, next) => {
  manufacturingController.createWorkOrder(req, res).catch(next);
});

manufacturingRouter.post("/work-orders/:id/start", ...requireManufacturing, (req, res, next) => {
  manufacturingController.startWorkOrder(req, res).catch(next);
});

manufacturingRouter.post("/work-orders/:id/complete", ...requireManufacturing, (req, res, next) => {
  manufacturingController.completeWorkOrder(req, res).catch(next);
});

