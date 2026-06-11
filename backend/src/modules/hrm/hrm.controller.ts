import type { Request, Response } from "express";

import { hrmService } from "./hrm.service";

export const hrmController = {
  async listDepartments(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await hrmService.listDepartments(companyId);
    return res.json({ success: true, data });
  },

  async createDepartment(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await hrmService.createDepartment(companyId, req.body);
    return res.json({ success: true, data });
  },

  async listEmployees(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await hrmService.listEmployees(companyId);
    return res.json({ success: true, data });
  },

  async createEmployee(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await hrmService.createEmployee(companyId, req.body);
    return res.json({ success: true, data });
  },

  async getEmployeeProfile(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const employeeId = Number(req.params.id);
    const data = await hrmService.getEmployeeProfile(companyId, employeeId);
    return res.json({ success: true, data });
  },

  async updateEmployeeProfile(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const employeeId = Number(req.params.id);
    const data = await hrmService.updateEmployeeProfile(companyId, employeeId, req.body);
    return res.json({ success: true, data });
  },

  async listAttendance(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const from = req.query.from ? String(req.query.from) : undefined;
    const to = req.query.to ? String(req.query.to) : undefined;
    const data = await hrmService.listAttendance(companyId, from, to);
    return res.json({ success: true, data });
  },

  async upsertAttendance(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    await hrmService.upsertAttendance(companyId, req.body);
    return res.json({ success: true, data: { ok: true } });
  },

  async listLeaveRequests(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const status = req.query.status ? String(req.query.status) : undefined;
    const data = await hrmService.listLeaveRequests(companyId, status);
    return res.json({ success: true, data });
  },

  async createLeaveRequest(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    await hrmService.createLeaveRequest(companyId, req.body);
    return res.json({ success: true, data: { ok: true } });
  },

  async approveLeave(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    await hrmService.approveLeave(companyId, id);
    return res.json({ success: true, data: { ok: true } });
  },

  async rejectLeave(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const id = Number(req.params.id);
    await hrmService.rejectLeave(companyId, id);
    return res.json({ success: true, data: { ok: true } });
  },

  // Recruitment
  async listJobPosts(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await hrmService.listJobPosts(companyId);
    return res.json({ success: true, data });
  },

  async createJobPost(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await hrmService.createJobPost(companyId, req.body);
    return res.json({ success: true, data });
  },

  async listApplicants(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const jobPostId = req.query.jobPostId ? Number(String(req.query.jobPostId)) : undefined;
    const data = await hrmService.listApplicants(companyId, jobPostId);
    return res.json({ success: true, data });
  },

  async createApplicant(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await hrmService.createApplicant(companyId, req.body);
    return res.json({ success: true, data });
  },

  // Performance
  async listPerformanceCycles(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await hrmService.listPerformanceCycles(companyId);
    return res.json({ success: true, data });
  },

  async createPerformanceCycle(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await hrmService.createPerformanceCycle(companyId, req.body);
    return res.json({ success: true, data });
  },

  async listPerformanceReviews(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const cycleId = req.query.cycleId ? Number(String(req.query.cycleId)) : undefined;
    const data = await hrmService.listPerformanceReviews(companyId, cycleId);
    return res.json({ success: true, data });
  },

  async upsertPerformanceReview(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await hrmService.upsertPerformanceReview(companyId, req.body);
    return res.json({ success: true, data });
  },

  // Training
  async listTrainingPrograms(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await hrmService.listTrainingPrograms(companyId);
    return res.json({ success: true, data });
  },

  async createTrainingProgram(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await hrmService.createTrainingProgram(companyId, req.body);
    return res.json({ success: true, data });
  },

  async listTrainingEnrollments(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const programId = req.query.programId ? Number(String(req.query.programId)) : undefined;
    const data = await hrmService.listTrainingEnrollments(companyId, programId);
    return res.json({ success: true, data });
  },

  async upsertTrainingEnrollment(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const data = await hrmService.upsertTrainingEnrollment(companyId, req.body);
    return res.json({ success: true, data });
  },
};

