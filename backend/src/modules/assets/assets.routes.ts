import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/requireAuth";
import { assetsController } from "./assets.controller";

export const assetsRouter = Router();

const requireAssets = [requireAuth, requireRole("FINANCE", "ADMIN")];

assetsRouter.get("/assets", ...requireAssets, (req, res, next) => {
  assetsController.listAssets(req, res).catch(next);
});

assetsRouter.post("/assets", ...requireAssets, (req, res, next) => {
  assetsController.createAsset(req, res).catch(next);
});

assetsRouter.get("/assets/:id/depreciation-entries", ...requireAssets, (req, res, next) => {
  assetsController.listDepreciation(req, res).catch(next);
});

assetsRouter.post("/assets/:id/depreciate", ...requireAssets, (req, res, next) => {
  assetsController.runDepreciation(req, res).catch(next);
});

assetsRouter.get("/assets/:id/maintenance", ...requireAssets, (req, res, next) => {
  assetsController.listMaintenance(req, res).catch(next);
});

assetsRouter.post("/assets/:id/maintenance", ...requireAssets, (req, res, next) => {
  assetsController.createMaintenance(req, res).catch(next);
});

