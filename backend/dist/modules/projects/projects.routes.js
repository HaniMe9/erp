"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectsRouter = void 0;
const express_1 = require("express");
const requireAuth_1 = require("../../middleware/requireAuth");
const projects_controller_1 = require("./projects.controller");
exports.projectsRouter = (0, express_1.Router)();
const requireProjects = [requireAuth_1.requireAuth, (0, requireAuth_1.requireRole)("HR", "ADMIN")];
exports.projectsRouter.get("/projects", ...requireProjects, (req, res, next) => {
    projects_controller_1.projectsController.listProjects(req, res).catch(next);
});
exports.projectsRouter.post("/projects", ...requireProjects, (req, res, next) => {
    projects_controller_1.projectsController.createProject(req, res).catch(next);
});
exports.projectsRouter.get("/projects/:id/tasks", ...requireProjects, (req, res, next) => {
    projects_controller_1.projectsController.listTasks(req, res).catch(next);
});
exports.projectsRouter.post("/projects/:id/tasks", ...requireProjects, (req, res, next) => {
    projects_controller_1.projectsController.createTask(req, res).catch(next);
});
exports.projectsRouter.get("/tasks/:id/time-entries", ...requireProjects, (req, res, next) => {
    projects_controller_1.projectsController.listTimeEntries(req, res).catch(next);
});
exports.projectsRouter.post("/tasks/:id/time-entries", ...requireProjects, (req, res, next) => {
    projects_controller_1.projectsController.createTimeEntry(req, res).catch(next);
});
//# sourceMappingURL=projects.routes.js.map