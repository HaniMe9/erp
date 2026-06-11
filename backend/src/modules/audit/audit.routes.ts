import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/requireAuth";
import { auditController } from "./audit.controller";

export const auditRouter = Router();

const requireAdmin = [requireAuth, requireRole("ADMIN")];

auditRouter.get("/audit-logs", ...requireAdmin, (req, res, next) => {
  auditController.list(req, res).catch(next);
});

