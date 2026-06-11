import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/requireAuth";
import { workflowController } from "./workflow.controller";

export const workflowRouter = Router();

const requireAdmin = [requireAuth, requireRole("ADMIN")];

workflowRouter.get("/approvals", ...requireAdmin, (req, res, next) => {
  workflowController.listApprovals(req, res).catch(next);
});

workflowRouter.post("/approvals", ...requireAdmin, (req, res, next) => {
  workflowController.createApproval(req, res).catch(next);
});

workflowRouter.post("/approvals/:id/approve", ...requireAdmin, (req, res, next) => {
  workflowController.approve(req, res).catch(next);
});

workflowRouter.post("/approvals/:id/reject", ...requireAdmin, (req, res, next) => {
  workflowController.reject(req, res).catch(next);
});

