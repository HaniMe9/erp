import { Router } from "express";

import { authController } from "./auth.controller";
import { requireAuth } from "../../middleware/requireAuth";
import { requireRole } from "../../middleware/requireAuth";

export const authRouter = Router();

authRouter.post("/register", (req, res, next) => {
  authController.register(req, res).catch(next);
});

authRouter.post("/login", (req, res, next) => {
  authController.login(req, res).catch(next);
});

authRouter.post("/refresh", (req, res, next) => {
  authController.refresh(req, res).catch(next);
});

authRouter.get("/me", requireAuth, (req, res, next) => {
  authController.me(req, res).catch(next);
});

authRouter.get("/users", requireAuth, requireRole("ADMIN"), (req, res, next) => {
  authController.listUsers(req, res).catch(next);
});

authRouter.post("/users", requireAuth, requireRole("ADMIN"), (req, res, next) => {
  authController.createUser(req, res).catch(next);
});

authRouter.patch("/users/:userId/roles", requireAuth, requireRole("ADMIN"), (req, res, next) => {
  authController.updateUserRoles(req, res).catch(next);
});

