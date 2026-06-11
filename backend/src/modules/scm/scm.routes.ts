import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/requireAuth";
import { scmController } from "./scm.controller";

export const scmRouter = Router();

const requireScm = [requireAuth, requireRole("INVENTORY", "ADMIN")];

scmRouter.get("/reorder-rules", ...requireScm, (req, res, next) => {
  scmController.listReorderRules(req, res).catch(next);
});
scmRouter.post("/reorder-rules", ...requireScm, (req, res, next) => {
  scmController.createReorderRule(req, res).catch(next);
});
scmRouter.delete("/reorder-rules/:id", ...requireScm, (req, res, next) => {
  scmController.deleteReorderRule(req, res).catch(next);
});

scmRouter.get("/recommendations", ...requireScm, (req, res, next) => {
  scmController.recommendations(req, res).catch(next);
});

