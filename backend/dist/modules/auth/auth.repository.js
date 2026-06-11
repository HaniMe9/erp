"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRepository = void 0;
const pool_1 = require("../../db/pool");
exports.authRepository = {
    async getCompanyById(companyId) {
        const [rows] = await pool_1.pool.execute("SELECT id, name FROM companies WHERE id = ? LIMIT 1", [companyId]);
        return rows[0] ?? null;
    },
    async createCompany(name) {
        const [result] = await pool_1.pool.execute("INSERT INTO companies (name) VALUES (?)", [name]);
        const insertId = result.insertId;
        return { id: insertId, name };
    },
    async getRoleRowsByCodes(codes) {
        if (codes.length === 0)
            return [];
        const placeholders = codes.map(() => "?").join(",");
        const [rows] = await pool_1.pool.execute(`SELECT id, code, name FROM roles WHERE code IN (${placeholders})`, codes);
        return rows.map((r) => r);
    },
    async getUserByEmail(companyId, email) {
        const [rows] = await pool_1.pool.execute("SELECT id, company_id, email, full_name, password_hash, status FROM users WHERE company_id = ? AND email = ? LIMIT 1", [companyId, email]);
        return rows[0] ?? null;
    },
    async createUser(input) {
        // transaction keeps user_roles consistent with user creation
        const conn = await pool_1.pool.getConnection();
        try {
            await conn.beginTransaction();
            const [result] = await conn.execute("INSERT INTO users (company_id, email, full_name, password_hash) VALUES (?, ?, ?, ?)", [input.companyId, input.email, input.fullName, input.passwordHash]);
            const userId = result.insertId;
            if (input.roleCodes.length > 0) {
                const roleRows = await this.getRoleRowsByCodes(input.roleCodes);
                const roleIds = roleRows.map((r) => r.id);
                if (roleIds.length > 0) {
                    // insert user_roles
                    const values = roleIds.map((roleId) => [userId, roleId]);
                    await conn.query("INSERT INTO user_roles (user_id, role_id) VALUES ?", [values]);
                }
            }
            await conn.commit();
            return userId;
        }
        catch (e) {
            await conn.rollback();
            throw e;
        }
        finally {
            conn.release();
        }
    },
    async getUserRoles(companyId, userId) {
        const [rows] = await pool_1.pool.execute(`SELECT r.code
       FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = ? AND r.code IS NOT NULL`, [userId]);
        const codes = rows.map((r) => r.code);
        // De-dupe
        return Array.from(new Set(codes));
    },
    async getUserById(companyId, userId) {
        const [rows] = await pool_1.pool.execute("SELECT id, company_id, email, full_name, password_hash, status FROM users WHERE company_id = ? AND id = ? LIMIT 1", [companyId, userId]);
        return rows[0] ?? null;
    },
    async listUsersByCompany(companyId) {
        const [rows] = await pool_1.pool.execute("SELECT id, company_id, email, full_name, password_hash, status FROM users WHERE company_id = ? ORDER BY created_at DESC", [companyId]);
        return rows.map((r) => r);
    },
    async replaceUserRoles(userId, roleCodes) {
        const conn = await pool_1.pool.getConnection();
        try {
            await conn.beginTransaction();
            await conn.execute("DELETE FROM user_roles WHERE user_id = ?", [userId]);
            if (roleCodes.length > 0) {
                const placeholders = roleCodes.map(() => "?").join(",");
                const [rows] = await conn.execute(`SELECT id FROM roles WHERE code IN (${placeholders})`, roleCodes);
                const roleIds = rows.map((r) => Number(r.id));
                if (roleIds.length > 0) {
                    const values = roleIds.map((roleId) => [userId, roleId]);
                    await conn.query("INSERT INTO user_roles (user_id, role_id) VALUES ?", [values]);
                }
            }
            await conn.commit();
        }
        catch (e) {
            await conn.rollback();
            throw e;
        }
        finally {
            conn.release();
        }
    },
};
//# sourceMappingURL=auth.repository.js.map