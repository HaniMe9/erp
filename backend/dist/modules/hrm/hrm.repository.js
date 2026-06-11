"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hrmRepository = void 0;
const pool_1 = require("../../db/pool");
exports.hrmRepository = {
    async listDepartments(companyId) {
        const [rows] = await pool_1.pool.execute("SELECT id, company_id, name FROM departments WHERE company_id = ? ORDER BY name ASC", [companyId]);
        return rows.map((r) => ({ id: r.id, companyId: r.company_id, name: r.name }));
    },
    async createDepartment(companyId, name) {
        const [result] = await pool_1.pool.execute("INSERT INTO departments (company_id, name) VALUES (?, ?)", [companyId, name]);
        const id = result.insertId;
        return { id, companyId, name };
    },
    async listEmployees(companyId) {
        const [rows] = await pool_1.pool.execute(`SELECT e.id, e.company_id, e.user_id, e.employee_code, e.full_name, e.email, e.phone,
              e.department_id, d.name as department_name, e.job_title, e.hire_date, e.status,
              p.tin, p.pension_id, p.residency_status, p.contract_type,
              p.bank_name, p.bank_account_number,
              pp.base_salary, pp.taxable_allowances, pp.non_taxable_allowances
       FROM employees e
       LEFT JOIN departments d ON d.id = e.department_id
       LEFT JOIN employee_profiles p ON p.employee_id = e.id
       LEFT JOIN employee_payroll_profiles pp ON pp.employee_id = e.id
       WHERE e.company_id = ?
       ORDER BY e.employee_code ASC`, [companyId]);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            userId: r.user_id ?? null,
            employeeCode: r.employee_code,
            fullName: r.full_name,
            email: r.email,
            phone: r.phone,
            departmentId: r.department_id,
            departmentName: r.department_name,
            jobTitle: r.job_title,
            hireDate: r.hire_date ? r.hire_date.toISOString().slice(0, 10) : null,
            status: r.status,
            tin: r.tin ?? null,
            pensionId: r.pension_id ?? null,
            residencyStatus: r.residency_status ?? null,
            contractType: r.contract_type ?? null,
            bankName: r.bank_name ?? null,
            bankAccountNumber: r.bank_account_number ?? null,
            baseSalary: Number(r.base_salary ?? 0),
            taxableAllowances: Number(r.taxable_allowances ?? 0),
            nonTaxableAllowances: Number(r.non_taxable_allowances ?? 0),
        }));
    },
    async createEmployee(companyId, input) {
        const [result] = await pool_1.pool.execute(`INSERT INTO employees
       (company_id, employee_code, full_name, email, phone, department_id, job_title, hire_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
            companyId,
            input.employeeCode,
            input.fullName,
            input.email ?? null,
            input.phone ?? null,
            input.departmentId ?? null,
            input.jobTitle ?? null,
            input.hireDate ?? null,
        ]);
        const id = result.insertId;
        const list = await this.listEmployees(companyId);
        const created = list.find((e) => e.id === id);
        if (!created)
            throw new Error("Employee not found after create");
        return created;
    },
    async getEmployeeProfile(companyId, employeeId) {
        const [rows] = await pool_1.pool.execute(`SELECT e.id as employeeId,
              p.tin, p.pension_id, p.residency_status, p.contract_type,
              p.bank_name, p.bank_account_number,
              p.emergency_contact_name, p.emergency_contact_phone, p.address,
              pp.base_salary, pp.taxable_allowances, pp.non_taxable_allowances
       FROM employees e
       LEFT JOIN employee_profiles p ON p.employee_id = e.id
       LEFT JOIN employee_payroll_profiles pp ON pp.employee_id = e.id
       WHERE e.company_id = ? AND e.id = ?
       LIMIT 1`, [companyId, employeeId]);
        const r = rows[0];
        if (!r)
            return null;
        return {
            employeeId: Number(r.employeeId),
            tin: r.tin ?? null,
            pensionId: r.pension_id ?? null,
            residencyStatus: r.residency_status ?? null,
            contractType: r.contract_type ?? null,
            bankName: r.bank_name ?? null,
            bankAccountNumber: r.bank_account_number ?? null,
            emergencyContactName: r.emergency_contact_name ?? null,
            emergencyContactPhone: r.emergency_contact_phone ?? null,
            address: r.address ?? null,
            baseSalary: Number(r.base_salary ?? 0),
            taxableAllowances: Number(r.taxable_allowances ?? 0),
            nonTaxableAllowances: Number(r.non_taxable_allowances ?? 0),
        };
    },
    async upsertEmployeeProfile(companyId, employeeId, input) {
        await pool_1.pool.execute(`INSERT INTO employee_profiles
        (employee_id, company_id, tin, pension_id, residency_status, contract_type, bank_name, bank_account_number,
         emergency_contact_name, emergency_contact_phone, address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         tin = VALUES(tin),
         pension_id = VALUES(pension_id),
         residency_status = VALUES(residency_status),
         contract_type = VALUES(contract_type),
         bank_name = VALUES(bank_name),
         bank_account_number = VALUES(bank_account_number),
         emergency_contact_name = VALUES(emergency_contact_name),
         emergency_contact_phone = VALUES(emergency_contact_phone),
         address = VALUES(address)`, [
            employeeId,
            companyId,
            input.tin ?? null,
            input.pensionId ?? null,
            input.residencyStatus ?? null,
            input.contractType ?? null,
            input.bankName ?? null,
            input.bankAccountNumber ?? null,
            input.emergencyContactName ?? null,
            input.emergencyContactPhone ?? null,
            input.address ?? null,
        ]);
    },
    async upsertEmployeePayrollProfile(companyId, employeeId, input) {
        await pool_1.pool.execute(`INSERT INTO employee_payroll_profiles
        (employee_id, company_id, base_salary, taxable_allowances, non_taxable_allowances)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         base_salary = VALUES(base_salary),
         taxable_allowances = VALUES(taxable_allowances),
         non_taxable_allowances = VALUES(non_taxable_allowances)`, [
            employeeId,
            companyId,
            Number(input.baseSalary ?? 0),
            Number(input.taxableAllowances ?? 0),
            Number(input.nonTaxableAllowances ?? 0),
        ]);
    },
    async listAttendance(companyId, from, to) {
        const where = ["a.company_id = ?"];
        const params = [companyId];
        if (from) {
            where.push("a.work_date >= ?");
            params.push(from);
        }
        if (to) {
            where.push("a.work_date <= ?");
            params.push(to);
        }
        const [rows] = await pool_1.pool.execute(`SELECT a.id, a.company_id, a.employee_id, e.employee_code, e.full_name,
              a.work_date, a.check_in_time, a.check_out_time, a.notes
       FROM attendance_logs a
       JOIN employees e ON e.id = a.employee_id
       WHERE ${where.join(" AND ")}
       ORDER BY a.work_date DESC, a.id DESC`, params);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            employeeId: r.employee_id,
            employeeCode: r.employee_code,
            employeeName: r.full_name,
            workDate: r.work_date.toISOString().slice(0, 10),
            checkInTime: r.check_in_time ? String(r.check_in_time) : null,
            checkOutTime: r.check_out_time ? String(r.check_out_time) : null,
            notes: r.notes,
        }));
    },
    async upsertAttendance(companyId, input) {
        await pool_1.pool.execute(`INSERT INTO attendance_logs (company_id, employee_id, work_date, check_in_time, check_out_time, notes)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         check_in_time = VALUES(check_in_time),
         check_out_time = VALUES(check_out_time),
         notes = VALUES(notes)`, [
            companyId,
            input.employeeId,
            input.workDate,
            input.checkInTime ?? null,
            input.checkOutTime ?? null,
            input.notes ?? null,
        ]);
    },
    async listLeaveRequests(companyId, status) {
        const where = ["l.company_id = ?"];
        const params = [companyId];
        if (status) {
            where.push("l.status = ?");
            params.push(status);
        }
        const [rows] = await pool_1.pool.execute(`SELECT l.id, l.company_id, l.employee_id, e.employee_code, e.full_name,
              l.leave_type, l.start_date, l.end_date, l.reason, l.status
       FROM leave_requests l
       JOIN employees e ON e.id = l.employee_id
       WHERE ${where.join(" AND ")}
       ORDER BY l.id DESC`, params);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            employeeId: r.employee_id,
            employeeCode: r.employee_code,
            employeeName: r.full_name,
            leaveType: r.leave_type,
            startDate: r.start_date.toISOString().slice(0, 10),
            endDate: r.end_date.toISOString().slice(0, 10),
            reason: r.reason,
            status: r.status,
        }));
    },
    async createLeaveRequest(companyId, input) {
        await pool_1.pool.execute(`INSERT INTO leave_requests (company_id, employee_id, leave_type, start_date, end_date, reason)
       VALUES (?, ?, ?, ?, ?, ?)`, [companyId, input.employeeId, input.leaveType, input.startDate, input.endDate, input.reason ?? null]);
    },
    async updateLeaveStatus(companyId, id, status) {
        await pool_1.pool.execute("UPDATE leave_requests SET status = ? WHERE company_id = ? AND id = ?", [status, companyId, id]);
    },
    // Recruitment
    async listJobPosts(companyId) {
        const [rows] = await pool_1.pool.execute(`SELECT j.id, j.company_id, j.title, j.department_id, d.name as department_name,
              j.employment_type, j.location, j.status, j.description, j.created_at
       FROM job_posts j
       LEFT JOIN departments d ON d.id = j.department_id
       WHERE j.company_id = ?
       ORDER BY j.id DESC`, [companyId]);
        return rows.map((r) => ({
            id: Number(r.id),
            companyId: Number(r.company_id),
            title: String(r.title),
            departmentId: r.department_id ?? null,
            departmentName: r.department_name ?? null,
            employmentType: r.employment_type ?? null,
            location: r.location ?? null,
            status: String(r.status),
            description: r.description ?? null,
            createdAt: r.created_at.toISOString(),
        }));
    },
    async createJobPost(companyId, input) {
        const [result] = await pool_1.pool.execute(`INSERT INTO job_posts (company_id, title, department_id, employment_type, location, status, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`, [
            companyId,
            input.title,
            input.departmentId ?? null,
            input.employmentType ?? null,
            input.location ?? null,
            input.status ?? "OPEN",
            input.description ?? null,
        ]);
        const id = result.insertId;
        const posts = await this.listJobPosts(companyId);
        const created = posts.find((p) => p.id === id);
        if (!created)
            throw new Error("Job post not found after create");
        return created;
    },
    async listApplicants(companyId, jobPostId) {
        const where = ["a.company_id = ?"];
        const params = [companyId];
        if (jobPostId) {
            where.push("a.job_post_id = ?");
            params.push(jobPostId);
        }
        const [rows] = await pool_1.pool.execute(`SELECT a.id, a.company_id, a.job_post_id, j.title as job_title,
              a.full_name, a.email, a.phone, a.cv_url, a.status, a.notes, a.created_at
       FROM applicants a
       JOIN job_posts j ON j.id = a.job_post_id
       WHERE ${where.join(" AND ")}
       ORDER BY a.id DESC`, params);
        return rows.map((r) => ({
            id: Number(r.id),
            companyId: Number(r.company_id),
            jobPostId: Number(r.job_post_id),
            jobTitle: String(r.job_title),
            fullName: String(r.full_name),
            email: r.email ?? null,
            phone: r.phone ?? null,
            cvUrl: r.cv_url ?? null,
            status: String(r.status),
            notes: r.notes ?? null,
            createdAt: r.created_at.toISOString(),
        }));
    },
    async createApplicant(companyId, input) {
        await pool_1.pool.execute(`INSERT INTO applicants (company_id, job_post_id, full_name, email, phone, cv_url, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
            companyId,
            input.jobPostId,
            input.fullName,
            input.email ?? null,
            input.phone ?? null,
            input.cvUrl ?? null,
            input.status ?? "APPLIED",
            input.notes ?? null,
        ]);
        const list = await this.listApplicants(companyId, input.jobPostId);
        return list[0];
    },
    // Performance
    async listPerformanceCycles(companyId) {
        const [rows] = await pool_1.pool.execute(`SELECT id, company_id, name, start_date, end_date, status
       FROM performance_cycles
       WHERE company_id = ?
       ORDER BY id DESC`, [companyId]);
        return rows.map((r) => ({
            id: Number(r.id),
            companyId: Number(r.company_id),
            name: String(r.name),
            startDate: r.start_date.toISOString().slice(0, 10),
            endDate: r.end_date.toISOString().slice(0, 10),
            status: String(r.status),
        }));
    },
    async createPerformanceCycle(companyId, input) {
        const [result] = await pool_1.pool.execute(`INSERT INTO performance_cycles (company_id, name, start_date, end_date, status)
       VALUES (?, ?, ?, ?, ?)`, [companyId, input.name, input.startDate, input.endDate, input.status ?? "OPEN"]);
        const id = result.insertId;
        const list = await this.listPerformanceCycles(companyId);
        const created = list.find((c) => c.id === id);
        if (!created)
            throw new Error("Performance cycle not found after create");
        return created;
    },
    async listPerformanceReviews(companyId, cycleId) {
        const where = ["r.company_id = ?"];
        const params = [companyId];
        if (cycleId) {
            where.push("r.cycle_id = ?");
            params.push(cycleId);
        }
        const [rows] = await pool_1.pool.execute(`SELECT r.id, r.company_id, r.cycle_id, c.name as cycle_name,
              r.employee_id, e.employee_code, e.full_name,
              r.score, r.summary, r.status, r.created_at
       FROM performance_reviews r
       JOIN performance_cycles c ON c.id = r.cycle_id
       JOIN employees e ON e.id = r.employee_id
       WHERE ${where.join(" AND ")}
       ORDER BY r.id DESC`, params);
        return rows.map((r) => ({
            id: Number(r.id),
            companyId: Number(r.company_id),
            cycleId: Number(r.cycle_id),
            cycleName: String(r.cycle_name),
            employeeId: Number(r.employee_id),
            employeeCode: String(r.employee_code),
            employeeName: String(r.full_name),
            score: r.score == null ? null : Number(r.score),
            summary: r.summary ?? null,
            status: String(r.status),
            createdAt: r.created_at.toISOString(),
        }));
    },
    async createPerformanceReview(companyId, input) {
        await pool_1.pool.execute(`INSERT INTO performance_reviews (company_id, cycle_id, employee_id, score, summary, status)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         score = VALUES(score),
         summary = VALUES(summary),
         status = VALUES(status)`, [companyId, input.cycleId, input.employeeId, input.score ?? null, input.summary ?? null, input.status ?? "DRAFT"]);
        const list = await this.listPerformanceReviews(companyId, input.cycleId);
        const created = list.find((r) => r.employeeId === input.employeeId);
        if (!created)
            throw new Error("Performance review not found after upsert");
        return created;
    },
    // Training
    async listTrainingPrograms(companyId) {
        const [rows] = await pool_1.pool.execute(`SELECT id, company_id, title, provider, start_date, end_date, status
       FROM training_programs
       WHERE company_id = ?
       ORDER BY id DESC`, [companyId]);
        return rows.map((r) => ({
            id: Number(r.id),
            companyId: Number(r.company_id),
            title: String(r.title),
            provider: r.provider ?? null,
            startDate: r.start_date ? r.start_date.toISOString().slice(0, 10) : null,
            endDate: r.end_date ? r.end_date.toISOString().slice(0, 10) : null,
            status: String(r.status),
        }));
    },
    async createTrainingProgram(companyId, input) {
        const [result] = await pool_1.pool.execute(`INSERT INTO training_programs (company_id, title, provider, start_date, end_date, status)
       VALUES (?, ?, ?, ?, ?, ?)`, [companyId, input.title, input.provider ?? null, input.startDate ?? null, input.endDate ?? null, input.status ?? "PLANNED"]);
        const id = result.insertId;
        const list = await this.listTrainingPrograms(companyId);
        const created = list.find((p) => p.id === id);
        if (!created)
            throw new Error("Training program not found after create");
        return created;
    },
    async listTrainingEnrollments(companyId, programId) {
        const where = ["t.company_id = ?"];
        const params = [companyId];
        if (programId) {
            where.push("t.program_id = ?");
            params.push(programId);
        }
        const [rows] = await pool_1.pool.execute(`SELECT t.id, t.company_id, t.program_id, p.title as program_title,
              t.employee_id, e.employee_code, e.full_name,
              t.status, t.created_at
       FROM training_enrollments t
       JOIN training_programs p ON p.id = t.program_id
       JOIN employees e ON e.id = t.employee_id
       WHERE ${where.join(" AND ")}
       ORDER BY t.id DESC`, params);
        return rows.map((r) => ({
            id: Number(r.id),
            companyId: Number(r.company_id),
            programId: Number(r.program_id),
            programTitle: String(r.program_title),
            employeeId: Number(r.employee_id),
            employeeCode: String(r.employee_code),
            employeeName: String(r.full_name),
            status: String(r.status),
            createdAt: r.created_at.toISOString(),
        }));
    },
    async createTrainingEnrollment(companyId, input) {
        await pool_1.pool.execute(`INSERT INTO training_enrollments (company_id, program_id, employee_id, status)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE status = VALUES(status)`, [companyId, input.programId, input.employeeId, input.status ?? "ENROLLED"]);
        const list = await this.listTrainingEnrollments(companyId, input.programId);
        const created = list.find((e) => e.employeeId === input.employeeId);
        if (!created)
            throw new Error("Enrollment not found after upsert");
        return created;
    },
};
//# sourceMappingURL=hrm.repository.js.map