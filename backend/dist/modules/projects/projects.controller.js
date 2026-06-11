"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectsController = void 0;
const projects_service_1 = require("./projects.service");
exports.projectsController = {
    async listProjects(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const limit = req.query.limit ? Number(String(req.query.limit)) : undefined;
        const input = {};
        if (limit)
            input.limit = limit;
        const data = await projects_service_1.projectsService.listProjects(companyId, input);
        return res.json({ success: true, data });
    },
    async createProject(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await projects_service_1.projectsService.createProject(companyId, req.body);
        return res.json({ success: true, data });
    },
    async listTasks(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const projectId = Number(req.params.id);
        const data = await projects_service_1.projectsService.listTasks(companyId, projectId);
        return res.json({ success: true, data });
    },
    async createTask(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const projectId = Number(req.params.id);
        const data = await projects_service_1.projectsService.createTask(companyId, { ...req.body, projectId });
        return res.json({ success: true, data });
    },
    async listTimeEntries(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const taskId = Number(req.params.id);
        const limit = req.query.limit ? Number(String(req.query.limit)) : undefined;
        const input = {};
        if (limit)
            input.limit = limit;
        const data = await projects_service_1.projectsService.listTimeEntries(companyId, taskId, input);
        return res.json({ success: true, data });
    },
    async createTimeEntry(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const taskId = Number(req.params.id);
        await projects_service_1.projectsService.createTimeEntry(companyId, { ...req.body, taskId });
        return res.json({ success: true, data: { ok: true } });
    },
};
//# sourceMappingURL=projects.controller.js.map