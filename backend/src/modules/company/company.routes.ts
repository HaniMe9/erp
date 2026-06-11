import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/requireAuth";
import { companyController } from "./company.controller";

export const companyRouter = Router();

companyRouter.get("/settings", requireAuth, (req, res, next) => {
  companyController.getSettings(req, res).catch(next);
});

companyRouter.put("/settings", requireAuth, requireRole("ADMIN"), (req, res, next) => {
  companyController.updateSettings(req, res).catch(next);
});

