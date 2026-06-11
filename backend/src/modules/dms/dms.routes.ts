import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/requireAuth";
import { dmsController } from "./dms.controller";

export const dmsRouter = Router();

const requireDms = [
  requireAuth,
  requireRole("ADMIN", "FINANCE", "HR", "SALES", "INVENTORY", "EMPLOYEE"),
];

dmsRouter.get("/documents", ...requireDms, (req, res, next) => {
  dmsController.listDocuments(req, res).catch(next);
});

dmsRouter.post("/documents", ...requireDms, (req, res, next) => {
  dmsController.createDocument(req, res).catch(next);
});

dmsRouter.get("/documents/:id/versions", ...requireDms, (req, res, next) => {
  dmsController.listVersions(req, res).catch(next);
});

dmsRouter.post("/documents/:id/versions", ...requireDms, (req, res, next) => {
  dmsController.createVersion(req, res).catch(next);
});

