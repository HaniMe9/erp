import { z } from "zod";

import { HttpError } from "../../utils/httpError";
import { projectsRepository } from "./projects.repository";
import type { ProjectDto, TaskDto, TimeEntryDto } from "./projects.types";

const projectCreateSchema = z.object({
  code: z.string().min(2).max(50),
  name: z.string().min(2).max(200),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  memo: z.string().optional(),
});

const taskCreateSchema = z.object({
  projectId: z.coerce.number().int().positive(),
  title: z.string().min(2).max(200),
  description: z.string().max(10000).optional(),
  assignedEmployeeId: z.coerce.number().int().positive().optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

const timeEntryCreateSchema = z.object({
  taskId: z.coerce.number().int().positive(),
  employeeId: z.coerce.number().int().positive().optional(),
  workDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hours: z.coerce.number().positive(),
  notes: z.string().max(255).optional(),
});

export const projectsService = {
  async listProjects(companyId: number, input: { limit?: number }): Promise<ProjectDto[]> {
    return projectsRepository.listProjects(companyId, input);
  },

  async createProject(companyId: number, input: unknown): Promise<ProjectDto> {
    const parsed = projectCreateSchema.parse(input);
    return projectsRepository.createProject({
      companyId,
      code: parsed.code,
      name: parsed.name,
      startDate: parsed.startDate ?? null,
      endDate: parsed.endDate ?? null,
      memo: parsed.memo ?? null,
    });
  },

  async listTasks(companyId: number, projectId: number): Promise<TaskDto[]> {
    // simple check: list should be fine; if project doesn't exist, it'll return empty
    return projectsRepository.listTasks(companyId, projectId);
  },

  async createTask(companyId: number, input: unknown): Promise<TaskDto> {
    const parsed = taskCreateSchema.parse(input);
    const assignedEmployeeId = parsed.assignedEmployeeId ?? null;
    return projectsRepository.createTask({
      companyId,
      projectId: parsed.projectId,
      title: parsed.title,
      description: parsed.description ?? null,
      assignedEmployeeId,
      dueDate: parsed.dueDate ?? null,
    });
  },

  async listTimeEntries(companyId: number, taskId: number, input: { limit?: number }): Promise<TimeEntryDto[]> {
    return projectsRepository.listTimeEntries(companyId, taskId, input);
  },

  async createTimeEntry(companyId: number, input: unknown): Promise<void> {
    const parsed = timeEntryCreateSchema.parse(input);
    return projectsRepository.createTimeEntry({
      companyId,
      taskId: parsed.taskId,
      employeeId: parsed.employeeId ?? null,
      workDate: parsed.workDate,
      hours: parsed.hours,
      notes: parsed.notes ?? null,
    });
  },
};

