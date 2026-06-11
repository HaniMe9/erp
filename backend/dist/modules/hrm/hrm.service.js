"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hrmService = void 0;
const zod_1 = require("zod");
const httpError_1 = require("../../utils/httpError");
const hrm_repository_1 = require("./hrm.repository");
const departmentSchema = zod_1.z.object({ name: zod_1.z.string().min(2).max(200) });
const employeeSchema = zod_1.z.object({
    employeeCode: zod_1.z.string().min(1).max(50),
    fullName: zod_1.z.string().min(2).max(200),
    email: zod_1.z.string().email().optional(),
    phone: zod_1.z.string().max(50).optional(),
    departmentId: zod_1.z.coerce.number().int().positive().optional(),
    jobTitle: zod_1.z.string().max(100).optional(),
    hireDate: zod_1.z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/).optional(),
    tin: zod_1.z.string().max(60).optional(),
    pensionId: zod_1.z.string().max(60).optional(),
    residencyStatus: zod_1.z.enum(["RESIDENT", "NON_RESIDENT"]).optional(),
    contractType: zod_1.z.enum(["DEFINITE", "INDEFINITE", "CASUAL"]).optional(),
    bankName: zod_1.z.string().max(120).optional(),
    bankAccountNumber: zod_1.z.string().max(80).optional(),
    emergencyContactName: zod_1.z.string().max(200).optional(),
    emergencyContactPhone: zod_1.z.string().max(50).optional(),
    address: zod_1.z.string().max(255).optional(),
    baseSalary: zod_1.z.coerce.number().nonnegative().optional(),
    taxableAllowances: zod_1.z.coerce.number().nonnegative().optional(),
    nonTaxableAllowances: zod_1.z.coerce.number().nonnegative().optional(),
});
const employeeProfileUpdateSchema = zod_1.z.object({
    tin: zod_1.z.string().max(60).optional(),
    pensionId: zod_1.z.string().max(60).optional(),
    residencyStatus: zod_1.z.enum(["RESIDENT", "NON_RESIDENT"]).optional(),
    contractType: zod_1.z.enum(["DEFINITE", "INDEFINITE", "CASUAL"]).optional(),
    bankName: zod_1.z.string().max(120).optional(),
    bankAccountNumber: zod_1.z.string().max(80).optional(),
    emergencyContactName: zod_1.z.string().max(200).optional(),
    emergencyContactPhone: zod_1.z.string().max(50).optional(),
    address: zod_1.z.string().max(255).optional(),
    baseSalary: zod_1.z.coerce.number().nonnegative().optional(),
    taxableAllowances: zod_1.z.coerce.number().nonnegative().optional(),
    nonTaxableAllowances: zod_1.z.coerce.number().nonnegative().optional(),
});
const attendanceSchema = zod_1.z.object({
    employeeId: zod_1.z.coerce.number().int().positive(),
    workDate: zod_1.z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
    checkInTime: zod_1.z.string().max(20).optional(),
    checkOutTime: zod_1.z.string().max(20).optional(),
    notes: zod_1.z.string().max(255).optional(),
});
const leaveSchema = zod_1.z.object({
    employeeId: zod_1.z.coerce.number().int().positive(),
    leaveType: zod_1.z.string().min(2).max(50),
    startDate: zod_1.z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
    endDate: zod_1.z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
    reason: zod_1.z.string().max(255).optional(),
});
const jobPostSchema = zod_1.z.object({
    title: zod_1.z.string().min(2).max(200),
    departmentId: zod_1.z.coerce.number().int().positive().optional(),
    employmentType: zod_1.z.string().max(50).optional(),
    location: zod_1.z.string().max(120).optional(),
    status: zod_1.z.enum(["OPEN", "CLOSED"]).optional(),
    description: zod_1.z.string().max(5000).optional(),
});
const applicantSchema = zod_1.z.object({
    jobPostId: zod_1.z.coerce.number().int().positive(),
    fullName: zod_1.z.string().min(2).max(200),
    email: zod_1.z.string().email().optional(),
    phone: zod_1.z.string().max(50).optional(),
    cvUrl: zod_1.z.string().max(500).optional(),
    status: zod_1.z.string().max(30).optional(),
    notes: zod_1.z.string().max(500).optional(),
});
const performanceCycleSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(200),
    startDate: zod_1.z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
    endDate: zod_1.z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
    status: zod_1.z.enum(["OPEN", "CLOSED"]).optional(),
});
const performanceReviewSchema = zod_1.z.object({
    cycleId: zod_1.z.coerce.number().int().positive(),
    employeeId: zod_1.z.coerce.number().int().positive(),
    score: zod_1.z.coerce.number().min(0).max(100).optional(),
    summary: zod_1.z.string().max(500).optional(),
    status: zod_1.z.enum(["DRAFT", "SUBMITTED", "APPROVED"]).optional(),
});
const trainingProgramSchema = zod_1.z.object({
    title: zod_1.z.string().min(2).max(200),
    provider: zod_1.z.string().max(200).optional(),
    startDate: zod_1.z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/).optional(),
    endDate: zod_1.z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/).optional(),
    status: zod_1.z.enum(["PLANNED", "ACTIVE", "COMPLETED", "CANCELLED"]).optional(),
});
const trainingEnrollmentSchema = zod_1.z.object({
    programId: zod_1.z.coerce.number().int().positive(),
    employeeId: zod_1.z.coerce.number().int().positive(),
    status: zod_1.z.enum(["ENROLLED", "COMPLETED", "DROPPED"]).optional(),
});
exports.hrmService = {
    async listDepartments(companyId) {
        return hrm_repository_1.hrmRepository.listDepartments(companyId);
    },
    async createDepartment(companyId, input) {
        const parsed = departmentSchema.parse(input);
        return hrm_repository_1.hrmRepository.createDepartment(companyId, parsed.name);
    },
    async listEmployees(companyId) {
        return hrm_repository_1.hrmRepository.listEmployees(companyId);
    },
    async createEmployee(companyId, input) {
        const parsed = employeeSchema.parse(input);
        const created = await hrm_repository_1.hrmRepository.createEmployee(companyId, {
            employeeCode: parsed.employeeCode,
            fullName: parsed.fullName,
            ...(parsed.email ? { email: parsed.email } : {}),
            ...(parsed.phone ? { phone: parsed.phone } : {}),
            ...(parsed.departmentId ? { departmentId: parsed.departmentId } : {}),
            ...(parsed.jobTitle ? { jobTitle: parsed.jobTitle } : {}),
            ...(parsed.hireDate ? { hireDate: parsed.hireDate } : {}),
        });
        const hasAnyProfile = parsed.tin ||
            parsed.pensionId ||
            parsed.residencyStatus ||
            parsed.contractType ||
            parsed.bankName ||
            parsed.bankAccountNumber ||
            parsed.emergencyContactName ||
            parsed.emergencyContactPhone ||
            parsed.address;
        if (hasAnyProfile) {
            await hrm_repository_1.hrmRepository.upsertEmployeeProfile(companyId, created.id, {
                ...(parsed.tin ? { tin: parsed.tin } : {}),
                ...(parsed.pensionId ? { pensionId: parsed.pensionId } : {}),
                ...(parsed.residencyStatus ? { residencyStatus: parsed.residencyStatus } : {}),
                ...(parsed.contractType ? { contractType: parsed.contractType } : {}),
                ...(parsed.bankName ? { bankName: parsed.bankName } : {}),
                ...(parsed.bankAccountNumber ? { bankAccountNumber: parsed.bankAccountNumber } : {}),
                ...(parsed.emergencyContactName ? { emergencyContactName: parsed.emergencyContactName } : {}),
                ...(parsed.emergencyContactPhone ? { emergencyContactPhone: parsed.emergencyContactPhone } : {}),
                ...(parsed.address ? { address: parsed.address } : {}),
            });
        }
        const hasPayrollDefaults = parsed.baseSalary != null || parsed.taxableAllowances != null || parsed.nonTaxableAllowances != null;
        if (hasPayrollDefaults) {
            await hrm_repository_1.hrmRepository.upsertEmployeePayrollProfile(companyId, created.id, {
                ...(parsed.baseSalary != null ? { baseSalary: parsed.baseSalary } : {}),
                ...(parsed.taxableAllowances != null ? { taxableAllowances: parsed.taxableAllowances } : {}),
                ...(parsed.nonTaxableAllowances != null ? { nonTaxableAllowances: parsed.nonTaxableAllowances } : {}),
            });
        }
        const refreshed = (await hrm_repository_1.hrmRepository.listEmployees(companyId)).find((e) => e.id === created.id);
        return refreshed ?? created;
    },
    async getEmployeeProfile(companyId, employeeId) {
        const profile = await hrm_repository_1.hrmRepository.getEmployeeProfile(companyId, employeeId);
        if (!profile)
            throw new httpError_1.HttpError(404, "Employee not found");
        return profile;
    },
    async updateEmployeeProfile(companyId, employeeId, input) {
        const parsed = employeeProfileUpdateSchema.parse(input);
        const existing = await hrm_repository_1.hrmRepository.getEmployeeProfile(companyId, employeeId);
        if (!existing)
            throw new httpError_1.HttpError(404, "Employee not found");
        await hrm_repository_1.hrmRepository.upsertEmployeeProfile(companyId, employeeId, {
            ...(parsed.tin ? { tin: parsed.tin } : {}),
            ...(parsed.pensionId ? { pensionId: parsed.pensionId } : {}),
            ...(parsed.residencyStatus ? { residencyStatus: parsed.residencyStatus } : {}),
            ...(parsed.contractType ? { contractType: parsed.contractType } : {}),
            ...(parsed.bankName ? { bankName: parsed.bankName } : {}),
            ...(parsed.bankAccountNumber ? { bankAccountNumber: parsed.bankAccountNumber } : {}),
            ...(parsed.emergencyContactName ? { emergencyContactName: parsed.emergencyContactName } : {}),
            ...(parsed.emergencyContactPhone ? { emergencyContactPhone: parsed.emergencyContactPhone } : {}),
            ...(parsed.address ? { address: parsed.address } : {}),
        });
        if (parsed.baseSalary != null || parsed.taxableAllowances != null || parsed.nonTaxableAllowances != null) {
            await hrm_repository_1.hrmRepository.upsertEmployeePayrollProfile(companyId, employeeId, {
                ...(parsed.baseSalary != null ? { baseSalary: parsed.baseSalary } : {}),
                ...(parsed.taxableAllowances != null ? { taxableAllowances: parsed.taxableAllowances } : {}),
                ...(parsed.nonTaxableAllowances != null ? { nonTaxableAllowances: parsed.nonTaxableAllowances } : {}),
            });
        }
        const updated = await hrm_repository_1.hrmRepository.getEmployeeProfile(companyId, employeeId);
        if (!updated)
            throw new httpError_1.HttpError(404, "Employee not found");
        return updated;
    },
    async listAttendance(companyId, from, to) {
        return hrm_repository_1.hrmRepository.listAttendance(companyId, from, to);
    },
    async upsertAttendance(companyId, input) {
        const parsed = attendanceSchema.parse(input);
        await hrm_repository_1.hrmRepository.upsertAttendance(companyId, {
            employeeId: parsed.employeeId,
            workDate: parsed.workDate,
            ...(parsed.checkInTime ? { checkInTime: parsed.checkInTime } : {}),
            ...(parsed.checkOutTime ? { checkOutTime: parsed.checkOutTime } : {}),
            ...(parsed.notes ? { notes: parsed.notes } : {}),
        });
    },
    async listLeaveRequests(companyId, status) {
        return hrm_repository_1.hrmRepository.listLeaveRequests(companyId, status);
    },
    async createLeaveRequest(companyId, input) {
        const parsed = leaveSchema.parse(input);
        await hrm_repository_1.hrmRepository.createLeaveRequest(companyId, {
            employeeId: parsed.employeeId,
            leaveType: parsed.leaveType,
            startDate: parsed.startDate,
            endDate: parsed.endDate,
            ...(parsed.reason ? { reason: parsed.reason } : {}),
        });
    },
    async approveLeave(companyId, id) {
        await hrm_repository_1.hrmRepository.updateLeaveStatus(companyId, id, "APPROVED");
    },
    async rejectLeave(companyId, id) {
        await hrm_repository_1.hrmRepository.updateLeaveStatus(companyId, id, "REJECTED");
    },
    // Recruitment
    async listJobPosts(companyId) {
        return hrm_repository_1.hrmRepository.listJobPosts(companyId);
    },
    async createJobPost(companyId, input) {
        const parsed = jobPostSchema.parse(input);
        return hrm_repository_1.hrmRepository.createJobPost(companyId, {
            title: parsed.title,
            ...(parsed.departmentId ? { departmentId: parsed.departmentId } : {}),
            ...(parsed.employmentType ? { employmentType: parsed.employmentType } : {}),
            ...(parsed.location ? { location: parsed.location } : {}),
            ...(parsed.status ? { status: parsed.status } : {}),
            ...(parsed.description ? { description: parsed.description } : {}),
        });
    },
    async listApplicants(companyId, jobPostId) {
        return hrm_repository_1.hrmRepository.listApplicants(companyId, jobPostId);
    },
    async createApplicant(companyId, input) {
        const parsed = applicantSchema.parse(input);
        return hrm_repository_1.hrmRepository.createApplicant(companyId, {
            jobPostId: parsed.jobPostId,
            fullName: parsed.fullName,
            ...(parsed.email ? { email: parsed.email } : {}),
            ...(parsed.phone ? { phone: parsed.phone } : {}),
            ...(parsed.cvUrl ? { cvUrl: parsed.cvUrl } : {}),
            ...(parsed.status ? { status: parsed.status } : {}),
            ...(parsed.notes ? { notes: parsed.notes } : {}),
        });
    },
    // Performance
    async listPerformanceCycles(companyId) {
        return hrm_repository_1.hrmRepository.listPerformanceCycles(companyId);
    },
    async createPerformanceCycle(companyId, input) {
        const parsed = performanceCycleSchema.parse(input);
        if (parsed.startDate > parsed.endDate)
            throw new httpError_1.HttpError(400, "startDate must be <= endDate");
        return hrm_repository_1.hrmRepository.createPerformanceCycle(companyId, {
            name: parsed.name,
            startDate: parsed.startDate,
            endDate: parsed.endDate,
            ...(parsed.status ? { status: parsed.status } : {}),
        });
    },
    async listPerformanceReviews(companyId, cycleId) {
        return hrm_repository_1.hrmRepository.listPerformanceReviews(companyId, cycleId);
    },
    async upsertPerformanceReview(companyId, input) {
        const parsed = performanceReviewSchema.parse(input);
        return hrm_repository_1.hrmRepository.createPerformanceReview(companyId, {
            cycleId: parsed.cycleId,
            employeeId: parsed.employeeId,
            ...(parsed.score != null ? { score: parsed.score } : {}),
            ...(parsed.summary ? { summary: parsed.summary } : {}),
            ...(parsed.status ? { status: parsed.status } : {}),
        });
    },
    // Training
    async listTrainingPrograms(companyId) {
        return hrm_repository_1.hrmRepository.listTrainingPrograms(companyId);
    },
    async createTrainingProgram(companyId, input) {
        const parsed = trainingProgramSchema.parse(input);
        return hrm_repository_1.hrmRepository.createTrainingProgram(companyId, {
            title: parsed.title,
            ...(parsed.provider ? { provider: parsed.provider } : {}),
            ...(parsed.startDate ? { startDate: parsed.startDate } : {}),
            ...(parsed.endDate ? { endDate: parsed.endDate } : {}),
            ...(parsed.status ? { status: parsed.status } : {}),
        });
    },
    async listTrainingEnrollments(companyId, programId) {
        return hrm_repository_1.hrmRepository.listTrainingEnrollments(companyId, programId);
    },
    async upsertTrainingEnrollment(companyId, input) {
        const parsed = trainingEnrollmentSchema.parse(input);
        return hrm_repository_1.hrmRepository.createTrainingEnrollment(companyId, {
            programId: parsed.programId,
            employeeId: parsed.employeeId,
            ...(parsed.status ? { status: parsed.status } : {}),
        });
    },
};
//# sourceMappingURL=hrm.service.js.map