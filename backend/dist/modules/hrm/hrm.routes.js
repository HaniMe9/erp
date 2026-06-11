"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hrmRouter = void 0;
const express_1 = require("express");
const requireAuth_1 = require("../../middleware/requireAuth");
const hrm_controller_1 = require("./hrm.controller");
exports.hrmRouter = (0, express_1.Router)();
const requireHrm = [requireAuth_1.requireAuth, (0, requireAuth_1.requireRole)("HR", "ADMIN")];
exports.hrmRouter.get("/departments", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.listDepartments(req, res).catch(next);
});
exports.hrmRouter.post("/departments", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.createDepartment(req, res).catch(next);
});
exports.hrmRouter.get("/employees", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.listEmployees(req, res).catch(next);
});
exports.hrmRouter.post("/employees", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.createEmployee(req, res).catch(next);
});
exports.hrmRouter.get("/employees/:id/profile", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.getEmployeeProfile(req, res).catch(next);
});
exports.hrmRouter.put("/employees/:id/profile", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.updateEmployeeProfile(req, res).catch(next);
});
exports.hrmRouter.get("/attendance", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.listAttendance(req, res).catch(next);
});
exports.hrmRouter.post("/attendance", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.upsertAttendance(req, res).catch(next);
});
exports.hrmRouter.get("/leave-requests", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.listLeaveRequests(req, res).catch(next);
});
exports.hrmRouter.post("/leave-requests", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.createLeaveRequest(req, res).catch(next);
});
exports.hrmRouter.post("/leave-requests/:id/approve", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.approveLeave(req, res).catch(next);
});
exports.hrmRouter.post("/leave-requests/:id/reject", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.rejectLeave(req, res).catch(next);
});
// Recruitment
exports.hrmRouter.get("/recruitment/job-posts", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.listJobPosts(req, res).catch(next);
});
exports.hrmRouter.post("/recruitment/job-posts", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.createJobPost(req, res).catch(next);
});
exports.hrmRouter.get("/recruitment/applicants", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.listApplicants(req, res).catch(next);
});
exports.hrmRouter.post("/recruitment/applicants", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.createApplicant(req, res).catch(next);
});
// Performance
exports.hrmRouter.get("/performance/cycles", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.listPerformanceCycles(req, res).catch(next);
});
exports.hrmRouter.post("/performance/cycles", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.createPerformanceCycle(req, res).catch(next);
});
exports.hrmRouter.get("/performance/reviews", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.listPerformanceReviews(req, res).catch(next);
});
exports.hrmRouter.post("/performance/reviews", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.upsertPerformanceReview(req, res).catch(next);
});
// Training
exports.hrmRouter.get("/training/programs", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.listTrainingPrograms(req, res).catch(next);
});
exports.hrmRouter.post("/training/programs", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.createTrainingProgram(req, res).catch(next);
});
exports.hrmRouter.get("/training/enrollments", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.listTrainingEnrollments(req, res).catch(next);
});
exports.hrmRouter.post("/training/enrollments", ...requireHrm, (req, res, next) => {
    hrm_controller_1.hrmController.upsertTrainingEnrollment(req, res).catch(next);
});
//# sourceMappingURL=hrm.routes.js.map