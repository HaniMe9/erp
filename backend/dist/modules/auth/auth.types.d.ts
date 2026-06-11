export type RoleCode = "ADMIN" | "FINANCE" | "HR" | "SALES" | "INVENTORY" | "EMPLOYEE";
export type JwtUser = {
    userId: number;
    companyId: number;
    roles: RoleCode[];
};
export type AuthTokens = {
    accessToken: string;
    refreshToken: string;
};
export type AuthUserDto = {
    id: number;
    companyId: number;
    email: string;
    fullName: string;
    roles: RoleCode[];
};
export type AdminUserDto = {
    id: number;
    companyId: number;
    email: string;
    fullName: string;
    status: string;
    roles: RoleCode[];
};
//# sourceMappingURL=auth.types.d.ts.map