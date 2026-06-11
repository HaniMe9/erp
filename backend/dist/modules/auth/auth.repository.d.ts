import type { RoleCode } from "./auth.types";
export type CompanyRow = {
    id: number;
    name: string;
};
export type UserRow = {
    id: number;
    company_id: number;
    email: string;
    full_name: string;
    password_hash: string;
    status: string;
};
export type RoleRow = {
    id: number;
    code: RoleCode;
    name: string;
};
export declare const authRepository: {
    getCompanyById(companyId: number): Promise<CompanyRow | null>;
    createCompany(name: string): Promise<CompanyRow>;
    getRoleRowsByCodes(codes: RoleCode[]): Promise<RoleRow[]>;
    getUserByEmail(companyId: number, email: string): Promise<UserRow | null>;
    createUser(input: {
        companyId: number;
        email: string;
        fullName: string;
        passwordHash: string;
        roleCodes: RoleCode[];
    }): Promise<number>;
    getUserRoles(companyId: number, userId: number): Promise<RoleCode[]>;
    getUserById(companyId: number, userId: number): Promise<UserRow | null>;
    listUsersByCompany(companyId: number): Promise<UserRow[]>;
    replaceUserRoles(userId: number, roleCodes: RoleCode[]): Promise<void>;
};
//# sourceMappingURL=auth.repository.d.ts.map