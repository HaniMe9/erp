import type { Request, Response } from "express";
export declare const hrmController: {
    listDepartments(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createDepartment(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listEmployees(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createEmployee(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    getEmployeeProfile(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    updateEmployeeProfile(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listAttendance(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    upsertAttendance(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listLeaveRequests(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createLeaveRequest(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    approveLeave(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    rejectLeave(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listJobPosts(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createJobPost(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listApplicants(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createApplicant(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listPerformanceCycles(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createPerformanceCycle(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listPerformanceReviews(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    upsertPerformanceReview(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listTrainingPrograms(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    createTrainingProgram(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    listTrainingEnrollments(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    upsertTrainingEnrollment(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
};
//# sourceMappingURL=hrm.controller.d.ts.map