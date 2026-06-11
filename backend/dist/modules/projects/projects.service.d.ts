import type { ProjectDto, TaskDto, TimeEntryDto } from "./projects.types";
export declare const projectsService: {
    listProjects(companyId: number, input: {
        limit?: number;
    }): Promise<ProjectDto[]>;
    createProject(companyId: number, input: unknown): Promise<ProjectDto>;
    listTasks(companyId: number, projectId: number): Promise<TaskDto[]>;
    createTask(companyId: number, input: unknown): Promise<TaskDto>;
    listTimeEntries(companyId: number, taskId: number, input: {
        limit?: number;
    }): Promise<TimeEntryDto[]>;
    createTimeEntry(companyId: number, input: unknown): Promise<void>;
};
//# sourceMappingURL=projects.service.d.ts.map