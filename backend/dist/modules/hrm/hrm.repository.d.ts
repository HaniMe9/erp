import type { ApplicantDto, AttendanceDto, DepartmentDto, EmployeeDto, JobPostDto, LeaveRequestDto, PerformanceCycleDto, PerformanceReviewDto, TrainingEnrollmentDto, TrainingProgramDto } from "./hrm.types";
export declare const hrmRepository: {
    listDepartments(companyId: number): Promise<DepartmentDto[]>;
    createDepartment(companyId: number, name: string): Promise<DepartmentDto>;
    listEmployees(companyId: number): Promise<EmployeeDto[]>;
    createEmployee(companyId: number, input: {
        employeeCode: string;
        fullName: string;
        email?: string | null;
        phone?: string | null;
        departmentId?: number | null;
        jobTitle?: string | null;
        hireDate?: string | null;
    }): Promise<EmployeeDto>;
    getEmployeeProfile(companyId: number, employeeId: number): Promise<{
        employeeId: number;
        tin: string | null;
        pensionId: string | null;
        residencyStatus: string | null;
        contractType: string | null;
        bankName: string | null;
        bankAccountNumber: string | null;
        emergencyContactName: string | null;
        emergencyContactPhone: string | null;
        address: string | null;
        baseSalary: number;
        taxableAllowances: number;
        nonTaxableAllowances: number;
    } | null>;
    upsertEmployeeProfile(companyId: number, employeeId: number, input: {
        tin?: string | null;
        pensionId?: string | null;
        residencyStatus?: string | null;
        contractType?: string | null;
        bankName?: string | null;
        bankAccountNumber?: string | null;
        emergencyContactName?: string | null;
        emergencyContactPhone?: string | null;
        address?: string | null;
    }): Promise<void>;
    upsertEmployeePayrollProfile(companyId: number, employeeId: number, input: {
        baseSalary?: number;
        taxableAllowances?: number;
        nonTaxableAllowances?: number;
    }): Promise<void>;
    listAttendance(companyId: number, from?: string, to?: string): Promise<AttendanceDto[]>;
    upsertAttendance(companyId: number, input: {
        employeeId: number;
        workDate: string;
        checkInTime?: string | null;
        checkOutTime?: string | null;
        notes?: string | null;
    }): Promise<void>;
    listLeaveRequests(companyId: number, status?: string): Promise<LeaveRequestDto[]>;
    createLeaveRequest(companyId: number, input: {
        employeeId: number;
        leaveType: string;
        startDate: string;
        endDate: string;
        reason?: string | null;
    }): Promise<void>;
    updateLeaveStatus(companyId: number, id: number, status: "APPROVED" | "REJECTED"): Promise<void>;
    listJobPosts(companyId: number): Promise<JobPostDto[]>;
    createJobPost(companyId: number, input: {
        title: string;
        departmentId?: number | null;
        employmentType?: string | null;
        location?: string | null;
        status?: string;
        description?: string | null;
    }): Promise<JobPostDto>;
    listApplicants(companyId: number, jobPostId?: number): Promise<ApplicantDto[]>;
    createApplicant(companyId: number, input: {
        jobPostId: number;
        fullName: string;
        email?: string | null;
        phone?: string | null;
        cvUrl?: string | null;
        status?: string;
        notes?: string | null;
    }): Promise<ApplicantDto>;
    listPerformanceCycles(companyId: number): Promise<PerformanceCycleDto[]>;
    createPerformanceCycle(companyId: number, input: {
        name: string;
        startDate: string;
        endDate: string;
        status?: string;
    }): Promise<PerformanceCycleDto>;
    listPerformanceReviews(companyId: number, cycleId?: number): Promise<PerformanceReviewDto[]>;
    createPerformanceReview(companyId: number, input: {
        cycleId: number;
        employeeId: number;
        score?: number | null;
        summary?: string | null;
        status?: string;
    }): Promise<PerformanceReviewDto>;
    listTrainingPrograms(companyId: number): Promise<TrainingProgramDto[]>;
    createTrainingProgram(companyId: number, input: {
        title: string;
        provider?: string | null;
        startDate?: string | null;
        endDate?: string | null;
        status?: string;
    }): Promise<TrainingProgramDto>;
    listTrainingEnrollments(companyId: number, programId?: number): Promise<TrainingEnrollmentDto[]>;
    createTrainingEnrollment(companyId: number, input: {
        programId: number;
        employeeId: number;
        status?: string;
    }): Promise<TrainingEnrollmentDto>;
};
//# sourceMappingURL=hrm.repository.d.ts.map