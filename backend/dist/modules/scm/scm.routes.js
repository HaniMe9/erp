"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scmRouter = void 0;
const express_1 = require("express");
const requireAuth_1 = require("../../middleware/requireAuth");
const scm_controller_1 = require("./scm.controller");
exports.scmRouter = (0, express_1.Router)();
const requireScm = [requireAuth_1.requireAuth, (0, requireAuth_1.requireRole)("INVENTORY", "ADMIN")];
exports.scmRouter.get("/reorder-rules", ...requireScm, (req, res, next) => {
    scm_controller_1.scmController.listReorderRules(req, res).catch(next);
});
exports.scmRouter.post("/reorder-rules", ...requireScm, (req, res, next) => {
    scm_controller_1.scmController.createReorderRule(req, res).catch(next);
});
exports.scmRouter.delete("/reorder-rules/:id", ...requireScm, (req, res, next) => {
    scm_controller_1.scmController.deleteReorderRule(req, res).catch(next);
});
exports.scmRouter.get("/recommendations", ...requireScm, (req, res, next) => {
    scm_controller_1.scmController.recommendations(req, res).catch(next);
});
//# sourceMappingURL=scm.routes.js.map