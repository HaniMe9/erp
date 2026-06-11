export type ProjectStatus = "ACTIVE" | "ON_HOLD" | "COMPLETED";
export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";
export type ProjectDto = {
    id: number;
    companyId: number;
    code: string;
    name: string;
    status: ProjectStatus;
    startDate: string | null;
    endDate: string | null;
    memo: string | null;
};
export type TaskDto = {
    id: number;
    companyId: number;
    projectId: number;
    title: string;
    description: string | null;
    status: TaskStatus;
    assignedEmployeeId: number | null;
    assignedEmployeeName: string | null;
    dueDate: string | null;
};
export type TimeEntryDto = {
    id: number;
    companyId: number;
    taskId: number;
    employeeId: number | null;
    employeeName: string | null;
    workDate: string;
    hours: number;
    notes: string | null;
};
//# sourceMappingURL=projects.types.d.ts.map