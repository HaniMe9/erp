import { pool } from "../../db/pool";

import type { ProjectDto, TaskDto, TaskStatus, TimeEntryDto, ProjectStatus } from "./projects.types";

export const projectsRepository = {
  async listProjects(companyId: number, input: { limit?: number }): Promise<ProjectDto[]> {
    const limit = input.limit ?? 50;
    const [rows] = await pool.execute(
      `SELECT id, company_id, code, name, status, start_date, end_date, memo
       FROM projects
       WHERE company_id = ?
       ORDER BY id DESC
       LIMIT ?`,
      [companyId, limit],
    );
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      code: r.code as string,
      name: r.name as string,
      status: r.status as ProjectStatus,
      startDate: r.start_date ? (r.start_date as Date).toISOString().slice(0, 10) : null,
      endDate: r.end_date ? (r.end_date as Date).toISOString().slice(0, 10) : null,
      memo: r.memo as string | null,
    }));
  },

  async createProject(input: { companyId: number; code: string; name: string; startDate?: string | null; endDate?: string | null; memo?: string | null }): Promise<ProjectDto> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.execute(
        "INSERT INTO projects (company_id, code, name, status, start_date, end_date, memo) VALUES (?, ?, ?, 'ACTIVE', ?, ?, ?)",
        [input.companyId, input.code, input.name, input.startDate ?? null, input.endDate ?? null, input.memo ?? null],
      );
      const id = (result as any).insertId as number;
      await conn.commit();
      const projects = await this.listProjects(input.companyId, { limit: 1_000 });
      const created = projects.find((p) => p.id === id);
      if (!created) throw new Error("Project not found after create");
      return created;
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },

  async listTasks(companyId: number, projectId: number): Promise<TaskDto[]> {
    const [rows] = await pool.execute(
      `SELECT t.id, t.company_id, t.project_id, t.title, t.description, t.status,
              t.assigned_employee_id,
              e.full_name as assigned_employee_name,
              t.due_date
       FROM project_tasks t
       LEFT JOIN employees e ON e.id = t.assigned_employee_id
       WHERE t.company_id = ? AND t.project_id = ?
       ORDER BY t.id DESC`,
      [companyId, projectId],
    );
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      projectId: r.project_id as number,
      title: r.title as string,
      description: r.description as string | null,
      status: r.status as TaskStatus,
      assignedEmployeeId: r.assigned_employee_id ? (r.assigned_employee_id as number) : null,
      assignedEmployeeName: r.assigned_employee_name ? (r.assigned_employee_name as string) : null,
      dueDate: r.due_date ? (r.due_date as Date).toISOString().slice(0, 10) : null,
    }));
  },

  async createTask(input: { companyId: number; projectId: number; title: string; description?: string | null; assignedEmployeeId?: number | null; dueDate?: string | null }): Promise<TaskDto> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.execute(
        "INSERT INTO project_tasks (company_id, project_id, title, description, status, assigned_employee_id, due_date) VALUES (?, ?, ?, ?, 'TODO', ?, ?)",
        [input.companyId, input.projectId, input.title, input.description ?? null, input.assignedEmployeeId ?? null, input.dueDate ?? null],
      );
      const id = (result as any).insertId as number;
      await conn.commit();
      const tasks = await this.listTasks(input.companyId, input.projectId);
      const created = tasks.find((t) => t.id === id);
      if (!created) throw new Error("Task not found after create");
      return created;
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },

  async listTimeEntries(companyId: number, taskId: number, input: { limit?: number }): Promise<TimeEntryDto[]> {
    const limit = input.limit ?? 50;
    const [rows] = await pool.execute(
      `SELECT te.id, te.company_id, te.task_id, te.employee_id, te.work_date, te.hours, te.notes,
              e.full_name as employee_name,
              p.title as task_title
       FROM time_entries te
       LEFT JOIN employees e ON e.id = te.employee_id
       LEFT JOIN project_tasks p ON p.id = te.task_id
       WHERE te.company_id = ? AND te.task_id = ?
       ORDER BY te.id DESC
       LIMIT ?`,
      [companyId, taskId, limit],
    );
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      taskId: r.task_id as number,
      employeeId: r.employee_id ? (r.employee_id as number) : null,
      employeeName: r.employee_name ? (r.employee_name as string) : null,
      workDate: (r.work_date as Date).toISOString().slice(0, 10),
      hours: Number(r.hours),
      notes: r.notes as string | null,
    }));
  },

  async createTimeEntry(input: { companyId: number; taskId: number; employeeId?: number | null; workDate: string; hours: number; notes?: string | null }): Promise<void> {
    await pool.execute(
      "INSERT INTO time_entries (company_id, task_id, employee_id, work_date, hours, notes) VALUES (?, ?, ?, ?, ?, ?)",
      [input.companyId, input.taskId, input.employeeId ?? null, input.workDate, input.hours, input.notes ?? null],
    );
  },
};

