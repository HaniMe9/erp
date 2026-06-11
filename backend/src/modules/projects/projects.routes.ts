import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/requireAuth";
import { projectsController } from "./projects.controller";

export const projectsRouter = Router();

const requireProjects = [requireAuth, requireRole("HR", "ADMIN")];

projectsRouter.get("/projects", ...requireProjects, (req, res, next) => {
  projectsController.listProjects(req, res).catch(next);
});
projectsRouter.post("/projects", ...requireProjects, (req, res, next) => {
  projectsController.createProject(req, res).catch(next);
});

projectsRouter.get("/projects/:id/tasks", ...requireProjects, (req, res, next) => {
  projectsController.listTasks(req, res).catch(next);
});
projectsRouter.post("/projects/:id/tasks", ...requireProjects, (req, res, next) => {
  projectsController.createTask(req, res).catch(next);
});

projectsRouter.get("/tasks/:id/time-entries", ...requireProjects, (req, res, next) => {
  projectsController.listTimeEntries(req, res).catch(next);
});
projectsRouter.post("/tasks/:id/time-entries", ...requireProjects, (req, res, next) => {
  projectsController.createTimeEntry(req, res).catch(next);
});

