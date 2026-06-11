import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/requireAuth";
import { hrmController } from "./hrm.controller";

export const hrmRouter = Router();

const requireHrm = [requireAuth, requireRole("HR", "ADMIN")];

hrmRouter.get("/departments", ...requireHrm, (req, res, next) => {
  hrmController.listDepartments(req, res).catch(next);
});
hrmRouter.post("/departments", ...requireHrm, (req, res, next) => {
  hrmController.createDepartment(req, res).catch(next);
});

hrmRouter.get("/employees", ...requireHrm, (req, res, next) => {
  hrmController.listEmployees(req, res).catch(next);
});
hrmRouter.post("/employees", ...requireHrm, (req, res, next) => {
  hrmController.createEmployee(req, res).catch(next);
});
hrmRouter.get("/employees/:id/profile", ...requireHrm, (req, res, next) => {
  hrmController.getEmployeeProfile(req, res).catch(next);
});
hrmRouter.put("/employees/:id/profile", ...requireHrm, (req, res, next) => {
  hrmController.updateEmployeeProfile(req, res).catch(next);
});

hrmRouter.get("/attendance", ...requireHrm, (req, res, next) => {
  hrmController.listAttendance(req, res).catch(next);
});
hrmRouter.post("/attendance", ...requireHrm, (req, res, next) => {
  hrmController.upsertAttendance(req, res).catch(next);
});

hrmRouter.get("/leave-requests", ...requireHrm, (req, res, next) => {
  hrmController.listLeaveRequests(req, res).catch(next);
});
hrmRouter.post("/leave-requests", ...requireHrm, (req, res, next) => {
  hrmController.createLeaveRequest(req, res).catch(next);
});
hrmRouter.post("/leave-requests/:id/approve", ...requireHrm, (req, res, next) => {
  hrmController.approveLeave(req, res).catch(next);
});
hrmRouter.post("/leave-requests/:id/reject", ...requireHrm, (req, res, next) => {
  hrmController.rejectLeave(req, res).catch(next);
});

// Recruitment
hrmRouter.get("/recruitment/job-posts", ...requireHrm, (req, res, next) => {
  hrmController.listJobPosts(req, res).catch(next);
});
hrmRouter.post("/recruitment/job-posts", ...requireHrm, (req, res, next) => {
  hrmController.createJobPost(req, res).catch(next);
});
hrmRouter.get("/recruitment/applicants", ...requireHrm, (req, res, next) => {
  hrmController.listApplicants(req, res).catch(next);
});
hrmRouter.post("/recruitment/applicants", ...requireHrm, (req, res, next) => {
  hrmController.createApplicant(req, res).catch(next);
});

// Performance
hrmRouter.get("/performance/cycles", ...requireHrm, (req, res, next) => {
  hrmController.listPerformanceCycles(req, res).catch(next);
});
hrmRouter.post("/performance/cycles", ...requireHrm, (req, res, next) => {
  hrmController.createPerformanceCycle(req, res).catch(next);
});
hrmRouter.get("/performance/reviews", ...requireHrm, (req, res, next) => {
  hrmController.listPerformanceReviews(req, res).catch(next);
});
hrmRouter.post("/performance/reviews", ...requireHrm, (req, res, next) => {
  hrmController.upsertPerformanceReview(req, res).catch(next);
});

// Training
hrmRouter.get("/training/programs", ...requireHrm, (req, res, next) => {
  hrmController.listTrainingPrograms(req, res).catch(next);
});
hrmRouter.post("/training/programs", ...requireHrm, (req, res, next) => {
  hrmController.createTrainingProgram(req, res).catch(next);
});
hrmRouter.get("/training/enrollments", ...requireHrm, (req, res, next) => {
  hrmController.listTrainingEnrollments(req, res).catch(next);
});
hrmRouter.post("/training/enrollments", ...requireHrm, (req, res, next) => {
  hrmController.upsertTrainingEnrollment(req, res).catch(next);
});

