import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

import { env } from "../../config/env";
import { authRepository } from "./auth.repository";
import { HttpError } from "../../utils/httpError";
import type { AdminUserDto, AuthTokens, AuthUserDto, RoleCode } from "./auth.types";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(2),
  companyId: z.coerce.number().int().positive().optional(),
  companyName: z.string().min(2).optional(),
  roleCodes: z.array(z.enum(["ADMIN", "FINANCE", "HR", "SALES", "INVENTORY", "EMPLOYEE"])).optional(),
});

const loginSchema = z.object({
  companyId: z.coerce.number().int().positive(),
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

const adminCreateUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(2),
  roleCodes: z.array(z.enum(["ADMIN", "FINANCE", "HR", "SALES", "INVENTORY", "EMPLOYEE"])).min(1),
});

const adminUpdateUserRolesSchema = z.object({
  roleCodes: z.array(z.enum(["ADMIN", "FINANCE", "HR", "SALES", "INVENTORY", "EMPLOYEE"])).min(1),
});

type AccessPayload = {
  userId: number;
  companyId: number;
  roles: RoleCode[];
};

const signAccessToken = (payload: AccessPayload): string => {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_TTL_SECONDS });
};

const signRefreshToken = (payload: AccessPayload): string => {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_TTL_SECONDS });
};

export const authService = {
  async register(input: unknown): Promise<{ user: AuthUserDto; tokens: AuthTokens }> {
    const parsed = registerSchema.parse(input);

    let companyId: number | undefined = parsed.companyId;
    let createdCompany = false;

    if (!companyId && parsed.companyName) {
      const company = await authRepository.createCompany(parsed.companyName);
      companyId = company.id;
      createdCompany = true;
    }

    if (!companyId) {
      throw new HttpError(400, "companyId or companyName is required");
    }

    const company = await authRepository.getCompanyById(companyId);
    if (!company) {
      throw new HttpError(404, "Company not found");
    }

    const roleCodes =
      createdCompany
        ? (["ADMIN"] as RoleCode[])
        : ((parsed.roleCodes?.length ? parsed.roleCodes : (["EMPLOYEE"] as RoleCode[])) as RoleCode[]);

    const passwordHash = await bcrypt.hash(parsed.password, 10);

    // Prevent duplicate registration for the same company/email
    const existing = await authRepository.getUserByEmail(companyId, parsed.email);
    if (existing) throw new HttpError(409, "Email already registered");

    const userId = await authRepository.createUser({
      companyId,
      email: parsed.email.toLowerCase(),
      fullName: parsed.fullName,
      passwordHash,
      roleCodes,
    });

    const roles = await authRepository.getUserRoles(companyId, userId);
    const user: AuthUserDto = {
      id: userId,
      companyId,
      email: parsed.email.toLowerCase(),
      fullName: parsed.fullName,
      roles,
    };

    const payload: AccessPayload = { userId, companyId, roles };
    const tokens: AuthTokens = {
      accessToken: signAccessToken(payload),
      refreshToken: signRefreshToken(payload),
    };

    return { user, tokens };
  },

  async login(input: unknown): Promise<{ user: AuthUserDto; tokens: AuthTokens }> {
    const parsed = loginSchema.parse(input);

    const user = await authRepository.getUserByEmail(parsed.companyId, parsed.email.toLowerCase());
    if (!user || user.status !== "ACTIVE") {
      throw new HttpError(401, "Invalid credentials");
    }

    const ok = await bcrypt.compare(parsed.password, user.password_hash);
    if (!ok) throw new HttpError(401, "Invalid credentials");

    const roles = await authRepository.getUserRoles(parsed.companyId, user.id);
    const userDto: AuthUserDto = {
      id: user.id,
      companyId: parsed.companyId,
      email: user.email,
      fullName: user.full_name,
      roles,
    };

    const payload: AccessPayload = { userId: user.id, companyId: parsed.companyId, roles };
    const tokens: AuthTokens = {
      accessToken: signAccessToken(payload),
      refreshToken: signRefreshToken(payload),
    };
    return { user: userDto, tokens };
  },

  async refresh(input: unknown): Promise<AuthTokens> {
    const parsed = refreshSchema.parse(input);
    try {
      const decoded = jwt.verify(parsed.refreshToken, env.JWT_REFRESH_SECRET) as AccessPayload;
      const payload: AccessPayload = {
        userId: decoded.userId,
        companyId: decoded.companyId,
        roles: decoded.roles,
      };
      return { accessToken: signAccessToken(payload), refreshToken: signRefreshToken(payload) };
    } catch {
      throw new HttpError(401, "Invalid refresh token");
    }
  },

  async me(input: { user: AccessPayload }): Promise<AuthUserDto> {
    // For now, we only have payload from JWT; later we can fetch user record.
    // This endpoint exists mainly to validate token + show roles.
    const userRow = await authRepository.getUserById(input.user.companyId, input.user.userId);
    if (!userRow) throw new HttpError(404, "User not found");

    return {
      id: userRow.id,
      companyId: userRow.company_id,
      email: userRow.email,
      fullName: userRow.full_name,
      roles: input.user.roles,
    };
  },

  async adminListUsers(input: { user: AccessPayload }): Promise<AdminUserDto[]> {
    const rows = await authRepository.listUsersByCompany(input.user.companyId);
    const withRoles = await Promise.all(
      rows.map(async (row) => {
        const roles = await authRepository.getUserRoles(input.user.companyId, row.id);
        return {
          id: row.id,
          companyId: row.company_id,
          email: row.email,
          fullName: row.full_name,
          status: row.status,
          roles,
        } satisfies AdminUserDto;
      }),
    );
    return withRoles;
  },

  async adminCreateUser(
    input: { user: AccessPayload; payload: unknown },
  ): Promise<AdminUserDto> {
    const parsed = adminCreateUserSchema.parse(input.payload);
    const existing = await authRepository.getUserByEmail(input.user.companyId, parsed.email.toLowerCase());
    if (existing) throw new HttpError(409, "Email already registered");

    const passwordHash = await bcrypt.hash(parsed.password, 10);
    const userId = await authRepository.createUser({
      companyId: input.user.companyId,
      email: parsed.email.toLowerCase(),
      fullName: parsed.fullName,
      passwordHash,
      roleCodes: parsed.roleCodes as RoleCode[],
    });
    const roles = await authRepository.getUserRoles(input.user.companyId, userId);
    return {
      id: userId,
      companyId: input.user.companyId,
      email: parsed.email.toLowerCase(),
      fullName: parsed.fullName,
      status: "ACTIVE",
      roles,
    };
  },

  async adminUpdateUserRoles(input: {
    user: AccessPayload;
    targetUserId: number;
    payload: unknown;
  }): Promise<AdminUserDto> {
    const parsed = adminUpdateUserRolesSchema.parse(input.payload);
    const target = await authRepository.getUserById(input.user.companyId, input.targetUserId);
    if (!target) throw new HttpError(404, "User not found");

    await authRepository.replaceUserRoles(target.id, parsed.roleCodes as RoleCode[]);
    const roles = await authRepository.getUserRoles(input.user.companyId, target.id);
    return {
      id: target.id,
      companyId: target.company_id,
      email: target.email,
      fullName: target.full_name,
      status: target.status,
      roles,
    };
  },
};

