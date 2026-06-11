import { z } from "zod";

import { HttpError } from "../../utils/httpError";
import { hrmRepository } from "./hrm.repository";
import type {
  ApplicantDto,
  AttendanceDto,
  DepartmentDto,
  EmployeeDto,
  EmployeeProfileDto,
  JobPostDto,
  LeaveRequestDto,
  PerformanceCycleDto,
  PerformanceReviewDto,
  TrainingEnrollmentDto,
  TrainingProgramDto,
} from "./hrm.types";

const departmentSchema = z.object({ name: z.string().min(2).max(200) });

const employeeSchema = z.object({
  employeeCode: z.string().min(1).max(50),
  fullName: z.string().min(2).max(200),
  email: z.string().email().optional(),
  phone: z.string().max(50).optional(),
  departmentId: z.coerce.number().int().positive().optional(),
  jobTitle: z.string().max(100).optional(),
  hireDate: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/).optional(),
  tin: z.string().max(60).optional(),
  pensionId: z.string().max(60).optional(),
  residencyStatus: z.enum(["RESIDENT", "NON_RESIDENT"]).optional(),
  contractType: z.enum(["DEFINITE", "INDEFINITE", "CASUAL"]).optional(),
  bankName: z.string().max(120).optional(),
  bankAccountNumber: z.string().max(80).optional(),
  emergencyContactName: z.string().max(200).optional(),
  emergencyContactPhone: z.string().max(50).optional(),
  address: z.string().max(255).optional(),
  baseSalary: z.coerce.number().nonnegative().optional(),
  taxableAllowances: z.coerce.number().nonnegative().optional(),
  nonTaxableAllowances: z.coerce.number().nonnegative().optional(),
});

const employeeProfileUpdateSchema = z.object({
  tin: z.string().max(60).optional(),
  pensionId: z.string().max(60).optional(),
  residencyStatus: z.enum(["RESIDENT", "NON_RESIDENT"]).optional(),
  contractType: z.enum(["DEFINITE", "INDEFINITE", "CASUAL"]).optional(),
  bankName: z.string().max(120).optional(),
  bankAccountNumber: z.string().max(80).optional(),
  emergencyContactName: z.string().max(200).optional(),
  emergencyContactPhone: z.string().max(50).optional(),
  address: z.string().max(255).optional(),
  baseSalary: z.coerce.number().nonnegative().optional(),
  taxableAllowances: z.coerce.number().nonnegative().optional(),
  nonTaxableAllowances: z.coerce.number().nonnegative().optional(),
});

const attendanceSchema = z.object({
  employeeId: z.coerce.number().int().positive(),
  workDate: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
  checkInTime: z.string().max(20).optional(),
  checkOutTime: z.string().max(20).optional(),
  notes: z.string().max(255).optional(),
});

const leaveSchema = z.object({
  employeeId: z.coerce.number().int().positive(),
  leaveType: z.string().min(2).max(50),
  startDate: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
  endDate: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
  reason: z.string().max(255).optional(),
});

const jobPostSchema = z.object({
  title: z.string().min(2).max(200),
  departmentId: z.coerce.number().int().positive().optional(),
  employmentType: z.string().max(50).optional(),
  location: z.string().max(120).optional(),
  status: z.enum(["OPEN", "CLOSED"]).optional(),
  description: z.string().max(5000).optional(),
});

const applicantSchema = z.object({
  jobPostId: z.coerce.number().int().positive(),
  fullName: z.string().min(2).max(200),
  email: z.string().email().optional(),
  phone: z.string().max(50).optional(),
  cvUrl: z.string().max(500).optional(),
  status: z.string().max(30).optional(),
  notes: z.string().max(500).optional(),
});

const performanceCycleSchema = z.object({
  name: z.string().min(2).max(200),
  startDate: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
  endDate: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
  status: z.enum(["OPEN", "CLOSED"]).optional(),
});

const performanceReviewSchema = z.object({
  cycleId: z.coerce.number().int().positive(),
  employeeId: z.coerce.number().int().positive(),
  score: z.coerce.number().min(0).max(100).optional(),
  summary: z.string().max(500).optional(),
  status: z.enum(["DRAFT", "SUBMITTED", "APPROVED"]).optional(),
});

const trainingProgramSchema = z.object({
  title: z.string().min(2).max(200),
  provider: z.string().max(200).optional(),
  startDate: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/).optional(),
  endDate: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/).optional(),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED", "CANCELLED"]).optional(),
});

const trainingEnrollmentSchema = z.object({
  programId: z.coerce.number().int().positive(),
  employeeId: z.coerce.number().int().positive(),
  status: z.enum(["ENROLLED", "COMPLETED", "DROPPED"]).optional(),
});

export const hrmService = {
  async listDepartments(companyId: number): Promise<DepartmentDto[]> {
    return hrmRepository.listDepartments(companyId);
  },

  async createDepartment(companyId: number, input: unknown): Promise<DepartmentDto> {
    const parsed = departmentSchema.parse(input);
    return hrmRepository.createDepartment(companyId, parsed.name);
  },

  async listEmployees(companyId: number): Promise<EmployeeDto[]> {
    return hrmRepository.listEmployees(companyId);
  },

  async createEmployee(companyId: number, input: unknown): Promise<EmployeeDto> {
    const parsed = employeeSchema.parse(input);
    const created = await hrmRepository.createEmployee(companyId, {
      employeeCode: parsed.employeeCode,
      fullName: parsed.fullName,
      ...(parsed.email ? { email: parsed.email } : {}),
      ...(parsed.phone ? { phone: parsed.phone } : {}),
      ...(parsed.departmentId ? { departmentId: parsed.departmentId } : {}),
      ...(parsed.jobTitle ? { jobTitle: parsed.jobTitle } : {}),
      ...(parsed.hireDate ? { hireDate: parsed.hireDate } : {}),
    });

    const hasAnyProfile =
      parsed.tin ||
      parsed.pensionId ||
      parsed.residencyStatus ||
      parsed.contractType ||
      parsed.bankName ||
      parsed.bankAccountNumber ||
      parsed.emergencyContactName ||
      parsed.emergencyContactPhone ||
      parsed.address;

    if (hasAnyProfile) {
      await hrmRepository.upsertEmployeeProfile(companyId, created.id, {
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

    const hasPayrollDefaults =
      parsed.baseSalary != null || parsed.taxableAllowances != null || parsed.nonTaxableAllowances != null;
    if (hasPayrollDefaults) {
      await hrmRepository.upsertEmployeePayrollProfile(companyId, created.id, {
        ...(parsed.baseSalary != null ? { baseSalary: parsed.baseSalary } : {}),
        ...(parsed.taxableAllowances != null ? { taxableAllowances: parsed.taxableAllowances } : {}),
        ...(parsed.nonTaxableAllowances != null ? { nonTaxableAllowances: parsed.nonTaxableAllowances } : {}),
      });
    }

    const refreshed = (await hrmRepository.listEmployees(companyId)).find((e) => e.id === created.id);
    return refreshed ?? created;
  },

  async getEmployeeProfile(companyId: number, employeeId: number): Promise<EmployeeProfileDto> {
    const profile = await hrmRepository.getEmployeeProfile(companyId, employeeId);
    if (!profile) throw new HttpError(404, "Employee not found");
    return profile as EmployeeProfileDto;
  },

  async updateEmployeeProfile(companyId: number, employeeId: number, input: unknown): Promise<EmployeeProfileDto> {
    const parsed = employeeProfileUpdateSchema.parse(input);
    const existing = await hrmRepository.getEmployeeProfile(companyId, employeeId);
    if (!existing) throw new HttpError(404, "Employee not found");

    await hrmRepository.upsertEmployeeProfile(companyId, employeeId, {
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
      await hrmRepository.upsertEmployeePayrollProfile(companyId, employeeId, {
        ...(parsed.baseSalary != null ? { baseSalary: parsed.baseSalary } : {}),
        ...(parsed.taxableAllowances != null ? { taxableAllowances: parsed.taxableAllowances } : {}),
        ...(parsed.nonTaxableAllowances != null ? { nonTaxableAllowances: parsed.nonTaxableAllowances } : {}),
      });
    }

    const updated = await hrmRepository.getEmployeeProfile(companyId, employeeId);
    if (!updated) throw new HttpError(404, "Employee not found");
    return updated as EmployeeProfileDto;
  },

  async listAttendance(companyId: number, from?: string, to?: string): Promise<AttendanceDto[]> {
    return hrmRepository.listAttendance(companyId, from, to);
  },

  async upsertAttendance(companyId: number, input: unknown): Promise<void> {
    const parsed = attendanceSchema.parse(input);
    await hrmRepository.upsertAttendance(companyId, {
      employeeId: parsed.employeeId,
      workDate: parsed.workDate,
      ...(parsed.checkInTime ? { checkInTime: parsed.checkInTime } : {}),
      ...(parsed.checkOutTime ? { checkOutTime: parsed.checkOutTime } : {}),
      ...(parsed.notes ? { notes: parsed.notes } : {}),
    });
  },

  async listLeaveRequests(companyId: number, status?: string): Promise<LeaveRequestDto[]> {
    return hrmRepository.listLeaveRequests(companyId, status);
  },

  async createLeaveRequest(companyId: number, input: unknown): Promise<void> {
    const parsed = leaveSchema.parse(input);
    await hrmRepository.createLeaveRequest(companyId, {
      employeeId: parsed.employeeId,
      leaveType: parsed.leaveType,
      startDate: parsed.startDate,
      endDate: parsed.endDate,
      ...(parsed.reason ? { reason: parsed.reason } : {}),
    });
  },

  async approveLeave(companyId: number, id: number): Promise<void> {
    await hrmRepository.updateLeaveStatus(companyId, id, "APPROVED");
  },

  async rejectLeave(companyId: number, id: number): Promise<void> {
    await hrmRepository.updateLeaveStatus(companyId, id, "REJECTED");
  },

  // Recruitment
  async listJobPosts(companyId: number): Promise<JobPostDto[]> {
    return hrmRepository.listJobPosts(companyId);
  },

  async createJobPost(companyId: number, input: unknown): Promise<JobPostDto> {
    const parsed = jobPostSchema.parse(input);
    return hrmRepository.createJobPost(companyId, {
      title: parsed.title,
      ...(parsed.departmentId ? { departmentId: parsed.departmentId } : {}),
      ...(parsed.employmentType ? { employmentType: parsed.employmentType } : {}),
      ...(parsed.location ? { location: parsed.location } : {}),
      ...(parsed.status ? { status: parsed.status } : {}),
      ...(parsed.description ? { description: parsed.description } : {}),
    });
  },

  async listApplicants(companyId: number, jobPostId?: number): Promise<ApplicantDto[]> {
    return hrmRepository.listApplicants(companyId, jobPostId);
  },

  async createApplicant(companyId: number, input: unknown): Promise<ApplicantDto> {
    const parsed = applicantSchema.parse(input);
    return hrmRepository.createApplicant(companyId, {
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
  async listPerformanceCycles(companyId: number): Promise<PerformanceCycleDto[]> {
    return hrmRepository.listPerformanceCycles(companyId);
  },

  async createPerformanceCycle(companyId: number, input: unknown): Promise<PerformanceCycleDto> {
    const parsed = performanceCycleSchema.parse(input);
    if (parsed.startDate > parsed.endDate) throw new HttpError(400, "startDate must be <= endDate");
    return hrmRepository.createPerformanceCycle(companyId, {
      name: parsed.name,
      startDate: parsed.startDate,
      endDate: parsed.endDate,
      ...(parsed.status ? { status: parsed.status } : {}),
    });
  },

  async listPerformanceReviews(companyId: number, cycleId?: number): Promise<PerformanceReviewDto[]> {
    return hrmRepository.listPerformanceReviews(companyId, cycleId);
  },

  async upsertPerformanceReview(companyId: number, input: unknown): Promise<PerformanceReviewDto> {
    const parsed = performanceReviewSchema.parse(input);
    return hrmRepository.createPerformanceReview(companyId, {
      cycleId: parsed.cycleId,
      employeeId: parsed.employeeId,
      ...(parsed.score != null ? { score: parsed.score } : {}),
      ...(parsed.summary ? { summary: parsed.summary } : {}),
      ...(parsed.status ? { status: parsed.status } : {}),
    });
  },

  // Training
  async listTrainingPrograms(companyId: number): Promise<TrainingProgramDto[]> {
    return hrmRepository.listTrainingPrograms(companyId);
  },

  async createTrainingProgram(companyId: number, input: unknown): Promise<TrainingProgramDto> {
    const parsed = trainingProgramSchema.parse(input);
    return hrmRepository.createTrainingProgram(companyId, {
      title: parsed.title,
      ...(parsed.provider ? { provider: parsed.provider } : {}),
      ...(parsed.startDate ? { startDate: parsed.startDate } : {}),
      ...(parsed.endDate ? { endDate: parsed.endDate } : {}),
      ...(parsed.status ? { status: parsed.status } : {}),
    });
  },

  async listTrainingEnrollments(companyId: number, programId?: number): Promise<TrainingEnrollmentDto[]> {
    return hrmRepository.listTrainingEnrollments(companyId, programId);
  },

  async upsertTrainingEnrollment(companyId: number, input: unknown): Promise<TrainingEnrollmentDto> {
    const parsed = trainingEnrollmentSchema.parse(input);
    return hrmRepository.createTrainingEnrollment(companyId, {
      programId: parsed.programId,
      employeeId: parsed.employeeId,
      ...(parsed.status ? { status: parsed.status } : {}),
    });
  },
};

