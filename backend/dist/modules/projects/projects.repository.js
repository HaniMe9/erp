"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectsRepository = void 0;
const pool_1 = require("../../db/pool");
exports.projectsRepository = {
    async listProjects(companyId, input) {
        const limit = input.limit ?? 50;
        const [rows] = await pool_1.pool.execute(`SELECT id, company_id, code, name, status, start_date, end_date, memo
       FROM projects
       WHERE company_id = ?
       ORDER BY id DESC
       LIMIT ?`, [companyId, limit]);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            code: r.code,
            name: r.name,
            status: r.status,
            startDate: r.start_date ? r.start_date.toISOString().slice(0, 10) : null,
            endDate: r.end_date ? r.end_date.toISOString().slice(0, 10) : null,
            memo: r.memo,
        }));
    },
    async createProject(input) {
        const conn = await pool_1.pool.getConnection();
        try {
            await conn.beginTransaction();
            const [result] = await conn.execute("INSERT INTO projects (company_id, code, name, status, start_date, end_date, memo) VALUES (?, ?, ?, 'ACTIVE', ?, ?, ?)", [input.companyId, input.code, input.name, input.startDate ?? null, input.endDate ?? null, input.memo ?? null]);
            const id = result.insertId;
            await conn.commit();
            const projects = await this.listProjects(input.companyId, { limit: 1000 });
            const created = projects.find((p) => p.id === id);
            if (!created)
                throw new Error("Project not found after create");
            return created;
        }
        catch (e) {
            await conn.rollback();
            throw e;
        }
        finally {
            conn.release();
        }
    },
    async listTasks(companyId, projectId) {
        const [rows] = await pool_1.pool.execute(`SELECT t.id, t.company_id, t.project_id, t.title, t.description, t.status,
              t.assigned_employee_id,
              e.full_name as assigned_employee_name,
              t.due_date
       FROM project_tasks t
       LEFT JOIN employees e ON e.id = t.assigned_employee_id
       WHERE t.company_id = ? AND t.project_id = ?
       ORDER BY t.id DESC`, [companyId, projectId]);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            projectId: r.project_id,
            title: r.title,
            description: r.description,
            status: r.status,
            assignedEmployeeId: r.assigned_employee_id ? r.assigned_employee_id : null,
            assignedEmployeeName: r.assigned_employee_name ? r.assigned_employee_name : null,
            dueDate: r.due_date ? r.due_date.toISOString().slice(0, 10) : null,
        }));
    },
    async createTask(input) {
        const conn = await pool_1.pool.getConnection();
        try {
            await conn.beginTransaction();
            const [result] = await conn.execute("INSERT INTO project_tasks (company_id, project_id, title, description, status, assigned_employee_id, due_date) VALUES (?, ?, ?, ?, 'TODO', ?, ?)", [input.companyId, input.projectId, input.title, input.description ?? null, input.assignedEmployeeId ?? null, input.dueDate ?? null]);
            const id = result.insertId;
            await conn.commit();
            const tasks = await this.listTasks(input.companyId, input.projectId);
            const created = tasks.find((t) => t.id === id);
            if (!created)
                throw new Error("Task not found after create");
            return created;
        }
        catch (e) {
            await conn.rollback();
            throw e;
        }
        finally {
            conn.release();
        }
    },
    async listTimeEntries(companyId, taskId, input) {
        const limit = input.limit ?? 50;
        const [rows] = await pool_1.pool.execute(`SELECT te.id, te.company_id, te.task_id, te.employee_id, te.work_date, te.hours, te.notes,
              e.full_name as employee_name,
              p.title as task_title
       FROM time_entries te
       LEFT JOIN employees e ON e.id = te.employee_id
       LEFT JOIN project_tasks p ON p.id = te.task_id
       WHERE te.company_id = ? AND te.task_id = ?
       ORDER BY te.id DESC
       LIMIT ?`, [companyId, taskId, limit]);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            taskId: r.task_id,
            employeeId: r.employee_id ? r.employee_id : null,
            employeeName: r.employee_name ? r.employee_name : null,
            workDate: r.work_date.toISOString().slice(0, 10),
            hours: Number(r.hours),
            notes: r.notes,
        }));
    },
    async createTimeEntry(input) {
        await pool_1.pool.execute("INSERT INTO time_entries (company_id, task_id, employee_id, work_date, hours, notes) VALUES (?, ?, ?, ?, ?, ?)", [input.companyId, input.taskId, input.employeeId ?? null, input.workDate, input.hours, input.notes ?? null]);
    },
};
//# sourceMappingURL=projects.repository.js.map