import { pool } from "../../db/pool";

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

export const authRepository = {
  async getCompanyById(companyId: number): Promise<CompanyRow | null> {
    const [rows] = await pool.execute(
      "SELECT id, name FROM companies WHERE id = ? LIMIT 1",
      [companyId],
    );
    return (rows as any[])[0] ?? null;
  },

  async createCompany(name: string): Promise<CompanyRow> {
    const [result] = await pool.execute("INSERT INTO companies (name) VALUES (?)", [name]);
    const insertId = (result as any).insertId as number;
    return { id: insertId, name };
  },

  async getRoleRowsByCodes(codes: RoleCode[]): Promise<RoleRow[]> {
    if (codes.length === 0) return [];
    const placeholders = codes.map(() => "?").join(",");
    const [rows] = await pool.execute(
      `SELECT id, code, name FROM roles WHERE code IN (${placeholders})`,
      codes,
    );
    return (rows as any[]).map((r) => r as RoleRow);
  },

  async getUserByEmail(companyId: number, email: string): Promise<UserRow | null> {
    const [rows] = await pool.execute(
      "SELECT id, company_id, email, full_name, password_hash, status FROM users WHERE company_id = ? AND email = ? LIMIT 1",
      [companyId, email],
    );
    return (rows as any[])[0] ?? null;
  },

  async createUser(input: {
    companyId: number;
    email: string;
    fullName: string;
    passwordHash: string;
    roleCodes: RoleCode[];
  }): Promise<number> {
    // transaction keeps user_roles consistent with user creation
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [result] = await conn.execute(
        "INSERT INTO users (company_id, email, full_name, password_hash) VALUES (?, ?, ?, ?)",
        [input.companyId, input.email, input.fullName, input.passwordHash],
      );
      const userId = (result as any).insertId as number;

      if (input.roleCodes.length > 0) {
        const roleRows = await this.getRoleRowsByCodes(input.roleCodes);
        const roleIds = roleRows.map((r) => r.id);
        if (roleIds.length > 0) {
          // insert user_roles
          const values = roleIds.map((roleId) => [userId, roleId]);
          await conn.query(
            "INSERT INTO user_roles (user_id, role_id) VALUES ?",
            [values],
          );
        }
      }

      await conn.commit();
      return userId;
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },

  async getUserRoles(companyId: number, userId: number): Promise<RoleCode[]> {
    const [rows] = await pool.execute(
      `SELECT r.code
       FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = ? AND r.code IS NOT NULL`,
      [userId],
    );
    const codes = (rows as any[]).map((r) => r.code as RoleCode);
    // De-dupe
    return Array.from(new Set(codes));
  },

  async getUserById(companyId: number, userId: number): Promise<UserRow | null> {
    const [rows] = await pool.execute(
      "SELECT id, company_id, email, full_name, password_hash, status FROM users WHERE company_id = ? AND id = ? LIMIT 1",
      [companyId, userId],
    );
    return (rows as any[])[0] ?? null;
  },

  async listUsersByCompany(companyId: number): Promise<UserRow[]> {
    const [rows] = await pool.execute(
      "SELECT id, company_id, email, full_name, password_hash, status FROM users WHERE company_id = ? ORDER BY created_at DESC",
      [companyId],
    );
    return (rows as any[]).map((r) => r as UserRow);
  },

  async replaceUserRoles(userId: number, roleCodes: RoleCode[]): Promise<void> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.execute("DELETE FROM user_roles WHERE user_id = ?", [userId]);

      if (roleCodes.length > 0) {
        const placeholders = roleCodes.map(() => "?").join(",");
        const [rows] = await conn.execute(
          `SELECT id FROM roles WHERE code IN (${placeholders})`,
          roleCodes,
        );
        const roleIds = (rows as any[]).map((r) => Number(r.id));
        if (roleIds.length > 0) {
          const values = roleIds.map((roleId) => [userId, roleId]);
          await conn.query("INSERT INTO user_roles (user_id, role_id) VALUES ?", [values]);
        }
      }
      await conn.commit();
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },
};

