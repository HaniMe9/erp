"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hrmController = void 0;
const hrm_service_1 = require("./hrm.service");
exports.hrmController = {
    async listDepartments(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await hrm_service_1.hrmService.listDepartments(companyId);
        return res.json({ success: true, data });
    },
    async createDepartment(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await hrm_service_1.hrmService.createDepartment(companyId, req.body);
        return res.json({ success: true, data });
    },
    async listEmployees(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await hrm_service_1.hrmService.listEmployees(companyId);
        return res.json({ success: true, data });
    },
    async createEmployee(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await hrm_service_1.hrmService.createEmployee(companyId, req.body);
        return res.json({ success: true, data });
    },
    async getEmployeeProfile(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const employeeId = Number(req.params.id);
        const data = await hrm_service_1.hrmService.getEmployeeProfile(companyId, employeeId);
        return res.json({ success: true, data });
    },
    async updateEmployeeProfile(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const employeeId = Number(req.params.id);
        const data = await hrm_service_1.hrmService.updateEmployeeProfile(companyId, employeeId, req.body);
        return res.json({ success: true, data });
    },
    async listAttendance(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const from = req.query.from ? String(req.query.from) : undefined;
        const to = req.query.to ? String(req.query.to) : undefined;
        const data = await hrm_service_1.hrmService.listAttendance(companyId, from, to);
        return res.json({ success: true, data });
    },
    async upsertAttendance(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        await hrm_service_1.hrmService.upsertAttendance(companyId, req.body);
        return res.json({ success: true, data: { ok: true } });
    },
    async listLeaveRequests(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const status = req.query.status ? String(req.query.status) : undefined;
        const data = await hrm_service_1.hrmService.listLeaveRequests(companyId, status);
        return res.json({ success: true, data });
    },
    async createLeaveRequest(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        await hrm_service_1.hrmService.createLeaveRequest(companyId, req.body);
        return res.json({ success: true, data: { ok: true } });
    },
    async approveLeave(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const id = Number(req.params.id);
        await hrm_service_1.hrmService.approveLeave(companyId, id);
        return res.json({ success: true, data: { ok: true } });
    },
    async rejectLeave(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const id = Number(req.params.id);
        await hrm_service_1.hrmService.rejectLeave(companyId, id);
        return res.json({ success: true, data: { ok: true } });
    },
    // Recruitment
    async listJobPosts(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await hrm_service_1.hrmService.listJobPosts(companyId);
        return res.json({ success: true, data });
    },
    async createJobPost(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await hrm_service_1.hrmService.createJobPost(companyId, req.body);
        return res.json({ success: true, data });
    },
    async listApplicants(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const jobPostId = req.query.jobPostId ? Number(String(req.query.jobPostId)) : undefined;
        const data = await hrm_service_1.hrmService.listApplicants(companyId, jobPostId);
        return res.json({ success: true, data });
    },
    async createApplicant(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await hrm_service_1.hrmService.createApplicant(companyId, req.body);
        return res.json({ success: true, data });
    },
    // Performance
    async listPerformanceCycles(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await hrm_service_1.hrmService.listPerformanceCycles(companyId);
        return res.json({ success: true, data });
    },
    async createPerformanceCycle(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await hrm_service_1.hrmService.createPerformanceCycle(companyId, req.body);
        return res.json({ success: true, data });
    },
    async listPerformanceReviews(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const cycleId = req.query.cycleId ? Number(String(req.query.cycleId)) : undefined;
        const data = await hrm_service_1.hrmService.listPerformanceReviews(companyId, cycleId);
        return res.json({ success: true, data });
    },
    async upsertPerformanceReview(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await hrm_service_1.hrmService.upsertPerformanceReview(companyId, req.body);
        return res.json({ success: true, data });
    },
    // Training
    async listTrainingPrograms(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await hrm_service_1.hrmService.listTrainingPrograms(companyId);
        return res.json({ success: true, data });
    },
    async createTrainingProgram(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await hrm_service_1.hrmService.createTrainingProgram(companyId, req.body);
        return res.json({ success: true, data });
    },
    async listTrainingEnrollments(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const programId = req.query.programId ? Number(String(req.query.programId)) : undefined;
        const data = await hrm_service_1.hrmService.listTrainingEnrollments(companyId, programId);
        return res.json({ success: true, data });
    },
    async upsertTrainingEnrollment(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const data = await hrm_service_1.hrmService.upsertTrainingEnrollment(companyId, req.body);
        return res.json({ success: true, data });
    },
};
//# sourceMappingURL=hrm.controller.js.map