import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

import { env } from "../config/env";

import type { JwtUser, RoleCode } from "../modules/auth/auth.types";

type TokenPayload = {
  userId: number;
  companyId: number;
  roles: RoleCode[];
};

const parseBearerToken = (req: Request): string | null => {
  const header = req.header("authorization");
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (!scheme || scheme.toLowerCase() !== "bearer" || !token) return null;
  return token;
};

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const token = parseBearerToken(req);
  if (!token) return res.status(401).json({ success: false, error: { message: "Missing token" } });

  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as TokenPayload;
    req.user = {
      userId: decoded.userId,
      companyId: decoded.companyId,
      roles: decoded.roles,
    } satisfies JwtUser;
    next();
  } catch {
    return res.status(401).json({ success: false, error: { message: "Invalid/expired token" } });
  }
};

export const requireRole =
  (...allowed: RoleCode[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    const roles = req.user?.roles ?? [];
    const ok = allowed.some((r) => roles.includes(r));
    if (!ok) return res.status(403).json({ success: false, error: { message: "Forbidden" } });
    next();
  };

