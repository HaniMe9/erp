"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const express_1 = require("express");
const auth_controller_1 = require("./auth.controller");
const requireAuth_1 = require("../../middleware/requireAuth");
const requireAuth_2 = require("../../middleware/requireAuth");
exports.authRouter = (0, express_1.Router)();
exports.authRouter.post("/register", (req, res, next) => {
    auth_controller_1.authController.register(req, res).catch(next);
});
exports.authRouter.post("/login", (req, res, next) => {
    auth_controller_1.authController.login(req, res).catch(next);
});
exports.authRouter.post("/refresh", (req, res, next) => {
    auth_controller_1.authController.refresh(req, res).catch(next);
});
exports.authRouter.get("/me", requireAuth_1.requireAuth, (req, res, next) => {
    auth_controller_1.authController.me(req, res).catch(next);
});
exports.authRouter.get("/users", requireAuth_1.requireAuth, (0, requireAuth_2.requireRole)("ADMIN"), (req, res, next) => {
    auth_controller_1.authController.listUsers(req, res).catch(next);
});
exports.authRouter.post("/users", requireAuth_1.requireAuth, (0, requireAuth_2.requireRole)("ADMIN"), (req, res, next) => {
    auth_controller_1.authController.createUser(req, res).catch(next);
});
exports.authRouter.patch("/users/:userId/roles", requireAuth_1.requireAuth, (0, requireAuth_2.requireRole)("ADMIN"), (req, res, next) => {
    auth_controller_1.authController.updateUserRoles(req, res).catch(next);
});
//# sourceMappingURL=auth.routes.js.map