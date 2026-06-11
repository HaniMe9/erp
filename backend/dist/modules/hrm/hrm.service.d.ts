import type { ApplicantDto, AttendanceDto, DepartmentDto, EmployeeDto, EmployeeProfileDto, JobPostDto, LeaveRequestDto, PerformanceCycleDto, PerformanceReviewDto, TrainingEnrollmentDto, TrainingProgramDto } from "./hrm.types";
export declare const hrmService: {
    listDepartments(companyId: number): Promise<DepartmentDto[]>;
    createDepartment(companyId: number, input: unknown): Promise<DepartmentDto>;
    listEmployees(companyId: number): Promise<EmployeeDto[]>;
    createEmployee(companyId: number, input: unknown): Promise<EmployeeDto>;
    getEmployeeProfile(companyId: number, employeeId: number): Promise<EmployeeProfileDto>;
    updateEmployeeProfile(companyId: number, employeeId: number, input: unknown): Promise<EmployeeProfileDto>;
    listAttendance(companyId: number, from?: string, to?: string): Promise<AttendanceDto[]>;
    upsertAttendance(companyId: number, input: unknown): Promise<void>;
    listLeaveRequests(companyId: number, status?: string): Promise<LeaveRequestDto[]>;
    createLeaveRequest(companyId: number, input: unknown): Promise<void>;
    approveLeave(companyId: number, id: number): Promise<void>;
    rejectLeave(companyId: number, id: number): Promise<void>;
    listJobPosts(companyId: number): Promise<JobPostDto[]>;
    createJobPost(companyId: number, input: unknown): Promise<JobPostDto>;
    listApplicants(companyId: number, jobPostId?: number): Promise<ApplicantDto[]>;
    createApplicant(companyId: number, input: unknown): Promise<ApplicantDto>;
    listPerformanceCycles(companyId: number): Promise<PerformanceCycleDto[]>;
    createPerformanceCycle(companyId: number, input: unknown): Promise<PerformanceCycleDto>;
    listPerformanceReviews(companyId: number, cycleId?: number): Promise<PerformanceReviewDto[]>;
    upsertPerformanceReview(companyId: number, input: unknown): Promise<PerformanceReviewDto>;
    listTrainingPrograms(companyId: number): Promise<TrainingProgramDto[]>;
    createTrainingProgram(companyId: number, input: unknown): Promise<TrainingProgramDto>;
    listTrainingEnrollments(companyId: number, programId?: number): Promise<TrainingEnrollmentDto[]>;
    upsertTrainingEnrollment(companyId: number, input: unknown): Promise<TrainingEnrollmentDto>;
};
//# sourceMappingURL=hrm.service.d.ts.map