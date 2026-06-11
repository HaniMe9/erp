"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const zod_1 = require("zod");
const env_1 = require("../../config/env");
const auth_repository_1 = require("./auth.repository");
const httpError_1 = require("../../utils/httpError");
const registerSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8),
    fullName: zod_1.z.string().min(2),
    companyId: zod_1.z.coerce.number().int().positive().optional(),
    companyName: zod_1.z.string().min(2).optional(),
    roleCodes: zod_1.z.array(zod_1.z.enum(["ADMIN", "FINANCE", "HR", "SALES", "INVENTORY", "EMPLOYEE"])).optional(),
});
const loginSchema = zod_1.z.object({
    companyId: zod_1.z.coerce.number().int().positive(),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(1),
});
const refreshSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(10),
});
const adminCreateUserSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8),
    fullName: zod_1.z.string().min(2),
    roleCodes: zod_1.z.array(zod_1.z.enum(["ADMIN", "FINANCE", "HR", "SALES", "INVENTORY", "EMPLOYEE"])).min(1),
});
const adminUpdateUserRolesSchema = zod_1.z.object({
    roleCodes: zod_1.z.array(zod_1.z.enum(["ADMIN", "FINANCE", "HR", "SALES", "INVENTORY", "EMPLOYEE"])).min(1),
});
const signAccessToken = (payload) => {
    return jsonwebtoken_1.default.sign(payload, env_1.env.JWT_ACCESS_SECRET, { expiresIn: env_1.env.JWT_ACCESS_TTL_SECONDS });
};
const signRefreshToken = (payload) => {
    return jsonwebtoken_1.default.sign(payload, env_1.env.JWT_REFRESH_SECRET, { expiresIn: env_1.env.JWT_REFRESH_TTL_SECONDS });
};
exports.authService = {
    async register(input) {
        const parsed = registerSchema.parse(input);
        let companyId = parsed.companyId;
        let createdCompany = false;
        if (!companyId && parsed.companyName) {
            const company = await auth_repository_1.authRepository.createCompany(parsed.companyName);
            companyId = company.id;
            createdCompany = true;
        }
        if (!companyId) {
            throw new httpError_1.HttpError(400, "companyId or companyName is required");
        }
        const company = await auth_repository_1.authRepository.getCompanyById(companyId);
        if (!company) {
            throw new httpError_1.HttpError(404, "Company not found");
        }
        const roleCodes = createdCompany
            ? ["ADMIN"]
            : (parsed.roleCodes?.length ? parsed.roleCodes : ["EMPLOYEE"]);
        const passwordHash = await bcryptjs_1.default.hash(parsed.password, 10);
        // Prevent duplicate registration for the same company/email
        const existing = await auth_repository_1.authRepository.getUserByEmail(companyId, parsed.email);
        if (existing)
            throw new httpError_1.HttpError(409, "Email already registered");
        const userId = await auth_repository_1.authRepository.createUser({
            companyId,
            email: parsed.email.toLowerCase(),
            fullName: parsed.fullName,
            passwordHash,
            roleCodes,
        });
        const roles = await auth_repository_1.authRepository.getUserRoles(companyId, userId);
        const user = {
            id: userId,
            companyId,
            email: parsed.email.toLowerCase(),
            fullName: parsed.fullName,
            roles,
        };
        const payload = { userId, companyId, roles };
        const tokens = {
            accessToken: signAccessToken(payload),
            refreshToken: signRefreshToken(payload),
        };
        return { user, tokens };
    },
    async login(input) {
        const parsed = loginSchema.parse(input);
        const user = await auth_repository_1.authRepository.getUserByEmail(parsed.companyId, parsed.email.toLowerCase());
        if (!user || user.status !== "ACTIVE") {
            throw new httpError_1.HttpError(401, "Invalid credentials");
        }
        const ok = await bcryptjs_1.default.compare(parsed.password, user.password_hash);
        if (!ok)
            throw new httpError_1.HttpError(401, "Invalid credentials");
        const roles = await auth_repository_1.authRepository.getUserRoles(parsed.companyId, user.id);
        const userDto = {
            id: user.id,
            companyId: parsed.companyId,
            email: user.email,
            fullName: user.full_name,
            roles,
        };
        const payload = { userId: user.id, companyId: parsed.companyId, roles };
        const tokens = {
            accessToken: signAccessToken(payload),
            refreshToken: signRefreshToken(payload),
        };
        return { user: userDto, tokens };
    },
    async refresh(input) {
        const parsed = refreshSchema.parse(input);
        try {
            const decoded = jsonwebtoken_1.default.verify(parsed.refreshToken, env_1.env.JWT_REFRESH_SECRET);
            const payload = {
                userId: decoded.userId,
                companyId: decoded.companyId,
                roles: decoded.roles,
            };
            return { accessToken: signAccessToken(payload), refreshToken: signRefreshToken(payload) };
        }
        catch {
            throw new httpError_1.HttpError(401, "Invalid refresh token");
        }
    },
    async me(input) {
        // For now, we only have payload from JWT; later we can fetch user record.
        // This endpoint exists mainly to validate token + show roles.
        const userRow = await auth_repository_1.authRepository.getUserById(input.user.companyId, input.user.userId);
        if (!userRow)
            throw new httpError_1.HttpError(404, "User not found");
        return {
            id: userRow.id,
            companyId: userRow.company_id,
            email: userRow.email,
            fullName: userRow.full_name,
            roles: input.user.roles,
        };
    },
    async adminListUsers(input) {
        const rows = await auth_repository_1.authRepository.listUsersByCompany(input.user.companyId);
        const withRoles = await Promise.all(rows.map(async (row) => {
            const roles = await auth_repository_1.authRepository.getUserRoles(input.user.companyId, row.id);
            return {
                id: row.id,
                companyId: row.company_id,
                email: row.email,
                fullName: row.full_name,
                status: row.status,
                roles,
            };
        }));
        return withRoles;
    },
    async adminCreateUser(input) {
        const parsed = adminCreateUserSchema.parse(input.payload);
        const existing = await auth_repository_1.authRepository.getUserByEmail(input.user.companyId, parsed.email.toLowerCase());
        if (existing)
            throw new httpError_1.HttpError(409, "Email already registered");
        const passwordHash = await bcryptjs_1.default.hash(parsed.password, 10);
        const userId = await auth_repository_1.authRepository.createUser({
            companyId: input.user.companyId,
            email: parsed.email.toLowerCase(),
            fullName: parsed.fullName,
            passwordHash,
            roleCodes: parsed.roleCodes,
        });
        const roles = await auth_repository_1.authRepository.getUserRoles(input.user.companyId, userId);
        return {
            id: userId,
            companyId: input.user.companyId,
            email: parsed.email.toLowerCase(),
            fullName: parsed.fullName,
            status: "ACTIVE",
            roles,
        };
    },
    async adminUpdateUserRoles(input) {
        const parsed = adminUpdateUserRolesSchema.parse(input.payload);
        const target = await auth_repository_1.authRepository.getUserById(input.user.companyId, input.targetUserId);
        if (!target)
            throw new httpError_1.HttpError(404, "User not found");
        await auth_repository_1.authRepository.replaceUserRoles(target.id, parsed.roleCodes);
        const roles = await auth_repository_1.authRepository.getUserRoles(input.user.companyId, target.id);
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
//# sourceMappingURL=auth.service.js.map