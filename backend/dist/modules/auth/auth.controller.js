"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = void 0;
const auth_service_1 = require("./auth.service");
exports.authController = {
    async register(req, res) {
        const result = await auth_service_1.authService.register(req.body);
        return res.json({ success: true, data: result });
    },
    async login(req, res) {
        const result = await auth_service_1.authService.login(req.body);
        return res.json({ success: true, data: result });
    },
    async refresh(req, res) {
        const tokens = await auth_service_1.authService.refresh(req.body);
        return res.json({ success: true, data: tokens });
    },
    async me(req, res) {
        if (!req.user)
            return res.status(401).json({ success: false, error: { message: "Missing auth" } });
        const user = await auth_service_1.authService.me({ user: req.user });
        return res.json({ success: true, data: user });
    },
    async listUsers(req, res) {
        if (!req.user)
            return res.status(401).json({ success: false, error: { message: "Missing auth" } });
        const users = await auth_service_1.authService.adminListUsers({ user: req.user });
        return res.json({ success: true, data: users });
    },
    async createUser(req, res) {
        if (!req.user)
            return res.status(401).json({ success: false, error: { message: "Missing auth" } });
        const user = await auth_service_1.authService.adminCreateUser({ user: req.user, payload: req.body });
        return res.status(201).json({ success: true, data: user });
    },
    async updateUserRoles(req, res) {
        if (!req.user)
            return res.status(401).json({ success: false, error: { message: "Missing auth" } });
        const userId = Number(req.params.userId);
        const user = await auth_service_1.authService.adminUpdateUserRoles({
            user: req.user,
            targetUserId: userId,
            payload: req.body,
        });
        return res.json({ success: true, data: user });
    },
};
//# sourceMappingURL=auth.controller.js.map