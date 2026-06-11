import type { AdminUserDto, AuthTokens, AuthUserDto, RoleCode } from "./auth.types";
type AccessPayload = {
    userId: number;
    companyId: number;
    roles: RoleCode[];
};
export declare const authService: {
    register(input: unknown): Promise<{
        user: AuthUserDto;
        tokens: AuthTokens;
    }>;
    login(input: unknown): Promise<{
        user: AuthUserDto;
        tokens: AuthTokens;
    }>;
    refresh(input: unknown): Promise<AuthTokens>;
    me(input: {
        user: AccessPayload;
    }): Promise<AuthUserDto>;
    adminListUsers(input: {
        user: AccessPayload;
    }): Promise<AdminUserDto[]>;
    adminCreateUser(input: {
        user: AccessPayload;
        payload: unknown;
    }): Promise<AdminUserDto>;
    adminUpdateUserRoles(input: {
        user: AccessPayload;
        targetUserId: number;
        payload: unknown;
    }): Promise<AdminUserDto>;
};
export {};
//# sourceMappingURL=auth.service.d.ts.map