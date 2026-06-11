import type { ProjectDto, TaskDto, TimeEntryDto } from "./projects.types";
export declare const projectsRepository: {
    listProjects(companyId: number, input: {
        limit?: number;
    }): Promise<ProjectDto[]>;
    createProject(input: {
        companyId: number;
        code: string;
        name: string;
        startDate?: string | null;
        endDate?: string | null;
        memo?: string | null;
    }): Promise<ProjectDto>;
    listTasks(companyId: number, projectId: number): Promise<TaskDto[]>;
    createTask(input: {
        companyId: number;
        projectId: number;
        title: string;
        description?: string | null;
        assignedEmployeeId?: number | null;
        dueDate?: string | null;
    }): Promise<TaskDto>;
    listTimeEntries(companyId: number, taskId: number, input: {
        limit?: number;
    }): Promise<TimeEntryDto[]>;
    createTimeEntry(input: {
        companyId: number;
        taskId: number;
        employeeId?: number | null;
        workDate: string;
        hours: number;
        notes?: string | null;
    }): Promise<void>;
};
//# sourceMappingURL=projects.repository.d.ts.map