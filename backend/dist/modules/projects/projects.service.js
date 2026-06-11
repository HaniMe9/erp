"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectsService = void 0;
const zod_1 = require("zod");
const projects_repository_1 = require("./projects.repository");
const projectCreateSchema = zod_1.z.object({
    code: zod_1.z.string().min(2).max(50),
    name: zod_1.z.string().min(2).max(200),
    startDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    endDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    memo: zod_1.z.string().optional(),
});
const taskCreateSchema = zod_1.z.object({
    projectId: zod_1.z.coerce.number().int().positive(),
    title: zod_1.z.string().min(2).max(200),
    description: zod_1.z.string().max(10000).optional(),
    assignedEmployeeId: zod_1.z.coerce.number().int().positive().optional(),
    dueDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});
const timeEntryCreateSchema = zod_1.z.object({
    taskId: zod_1.z.coerce.number().int().positive(),
    employeeId: zod_1.z.coerce.number().int().positive().optional(),
    workDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    hours: zod_1.z.coerce.number().positive(),
    notes: zod_1.z.string().max(255).optional(),
});
exports.projectsService = {
    async listProjects(companyId, input) {
        return projects_repository_1.projectsRepository.listProjects(companyId, input);
    },
    async createProject(companyId, input) {
        const parsed = projectCreateSchema.parse(input);
        return projects_repository_1.projectsRepository.createProject({
            companyId,
            code: parsed.code,
            name: parsed.name,
            startDate: parsed.startDate ?? null,
            endDate: parsed.endDate ?? null,
            memo: parsed.memo ?? null,
        });
    },
    async listTasks(companyId, projectId) {
        // simple check: list should be fine; if project doesn't exist, it'll return empty
        return projects_repository_1.projectsRepository.listTasks(companyId, projectId);
    },
    async createTask(companyId, input) {
        const parsed = taskCreateSchema.parse(input);
        const assignedEmployeeId = parsed.assignedEmployeeId ?? null;
        return projects_repository_1.projectsRepository.createTask({
            companyId,
            projectId: parsed.projectId,
            title: parsed.title,
            description: parsed.description ?? null,
            assignedEmployeeId,
            dueDate: parsed.dueDate ?? null,
        });
    },
    async listTimeEntries(companyId, taskId, input) {
        return projects_repository_1.projectsRepository.listTimeEntries(companyId, taskId, input);
    },
    async createTimeEntry(companyId, input) {
        const parsed = timeEntryCreateSchema.parse(input);
        return projects_repository_1.projectsRepository.createTimeEntry({
            companyId,
            taskId: parsed.taskId,
            employeeId: parsed.employeeId ?? null,
            workDate: parsed.workDate,
            hours: parsed.hours,
            notes: parsed.notes ?? null,
        });
    },
};
//# sourceMappingURL=projects.service.js.map