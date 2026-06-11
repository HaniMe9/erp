import type { Request, Response } from "express";

import { authService } from "./auth.service";

export const authController = {
  async register(req: Request, res: Response) {
    const result = await authService.register(req.body);
    return res.json({ success: true, data: result });
  },

  async login(req: Request, res: Response) {
    const result = await authService.login(req.body);
    return res.json({ success: true, data: result });
  },

  async refresh(req: Request, res: Response) {
    const tokens = await authService.refresh(req.body);
    return res.json({ success: true, data: tokens });
  },

  async me(req: Request, res: Response) {
    if (!req.user) return res.status(401).json({ success: false, error: { message: "Missing auth" } });
    const user = await authService.me({ user: req.user });
    return res.json({ success: true, data: user });
  },

  async listUsers(req: Request, res: Response) {
    if (!req.user) return res.status(401).json({ success: false, error: { message: "Missing auth" } });
    const users = await authService.adminListUsers({ user: req.user });
    return res.json({ success: true, data: users });
  },

  async createUser(req: Request, res: Response) {
    if (!req.user) return res.status(401).json({ success: false, error: { message: "Missing auth" } });
    const user = await authService.adminCreateUser({ user: req.user, payload: req.body });
    return res.status(201).json({ success: true, data: user });
  },

  async updateUserRoles(req: Request, res: Response) {
    if (!req.user) return res.status(401).json({ success: false, error: { message: "Missing auth" } });
    const userId = Number(req.params.userId);
    const user = await authService.adminUpdateUserRoles({
      user: req.user,
      targetUserId: userId,
      payload: req.body,
    });
    return res.json({ success: true, data: user });
  },
};

