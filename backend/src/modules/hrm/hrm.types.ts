export type DepartmentDto = {
  id: number;
  companyId: number;
  name: string;
};

export type EmployeeDto = {
  id: number;
  companyId: number;
  userId: number | null;
  employeeCode: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  departmentId: number | null;
  departmentName?: string | null;
  jobTitle: string | null;
  hireDate: string | null; // YYYY-MM-DD
  status: string;
  tin?: string | null;
  pensionId?: string | null;
  residencyStatus?: string | null;
  contractType?: string | null;
  bankName?: string | null;
  bankAccountNumber?: string | null;
  baseSalary?: number;
  taxableAllowances?: number;
  nonTaxableAllowances?: number;
};

export type EmployeeProfileDto = {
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
};

export type AttendanceDto = {
  id: number;
  companyId: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  workDate: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  notes: string | null;
};

export type LeaveRequestDto = {
  id: number;
  companyId: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string | null;
  status: string;
};

export type JobPostDto = {
  id: number;
  companyId: number;
  title: string;
  departmentId: number | null;
  departmentName: string | null;
  employmentType: string | null;
  location: string | null;
  status: string;
  description: string | null;
  createdAt: string;
};

export type ApplicantDto = {
  id: number;
  companyId: number;
  jobPostId: number;
  jobTitle: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  cvUrl: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
};

export type PerformanceCycleDto = {
  id: number;
  companyId: number;
  name: string;
  startDate: string;
  endDate: string;
  status: string;
};

export type PerformanceReviewDto = {
  id: number;
  companyId: number;
  cycleId: number;
  cycleName: string;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  score: number | null;
  summary: string | null;
  status: string;
  createdAt: string;
};

export type TrainingProgramDto = {
  id: number;
  companyId: number;
  title: string;
  provider: string | null;
  startDate: string | null;
  endDate: string | null;
  status: string;
};

export type TrainingEnrollmentDto = {
  id: number;
  companyId: number;
  programId: number;
  programTitle: string;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  status: string;
  createdAt: string;
};

