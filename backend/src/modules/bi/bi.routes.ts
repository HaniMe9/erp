import { Router } from "express";

import { requireAuth } from "../../middleware/requireAuth";
import { biController } from "./bi.controller";

export const biRouter = Router();

biRouter.get("/kpis", requireAuth, (req, res, next) => {
  biController.kpis(req, res).catch(next);
});

