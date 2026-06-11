"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workflowRepository = void 0;
const pool_1 = require("../../db/pool");
exports.workflowRepository = {
    async listApprovals(companyId, input) {
        const limit = input.limit ?? 50;
        const status = input.status;
        const where = ["a.company_id = ?"];
        const params = [companyId];
        if (status) {
            where.push("a.status = ?");
            params.push(status);
        }
        const [rows] = await pool_1.pool.execute(`SELECT a.id, a.company_id, a.entity_type, a.entity_id, a.action, a.status,
              a.requested_by_user_id, a.decided_by_user_id, a.note, a.created_at, a.decided_at
       FROM approvals a
       WHERE ${where.join(" AND ")}
       ORDER BY a.id DESC
       LIMIT ?`, [...params, limit]);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            entityType: r.entity_type,
            entityId: r.entity_id,
            action: r.action,
            status: r.status,
            requestedByUserId: r.requested_by_user_id ? r.requested_by_user_id : null,
            decidedByUserId: r.decided_by_user_id ? r.decided_by_user_id : null,
            note: r.note,
            createdAt: r.created_at.toISOString(),
            decidedAt: r.decided_at ? r.decided_at.toISOString() : null,
        }));
    },
    async createApproval(input) {
        const conn = await pool_1.pool.getConnection();
        try {
            await conn.beginTransaction();
            const [result] = await conn.execute(`INSERT INTO approvals
         (company_id, entity_type, entity_id, action, status, requested_by_user_id, note)
         VALUES (?, ?, ?, ?, 'PENDING', ?, ?)`, [input.companyId, input.entityType, input.entityId, input.action, input.requestedByUserId, input.note ?? null]);
            const id = result.insertId;
            await conn.commit();
            const list = await this.listApprovals(input.companyId, { limit: 1000 });
            const created = list.find((a) => a.id === id);
            if (!created)
                throw new Error("Approval not found after create");
            return created;
        }
        catch (e) {
            await conn.rollback();
            throw e;
        }
        finally {
            conn.release();
        }
    },
    async decideApproval(input) {
        await pool_1.pool.execute(`UPDATE approvals
       SET status = ?, decided_by_user_id = ?, note = ?, decided_at = NOW()
       WHERE company_id = ? AND id = ?`, [input.status, input.decidedByUserId, input.note ?? null, input.companyId, input.approvalId]);
        const list = await this.listApprovals(input.companyId, { limit: 1000 });
        const updated = list.find((a) => a.id === input.approvalId);
        if (!updated)
            throw new Error("Approval not found after update");
        return updated;
    },
};
//# sourceMappingURL=workflow.repository.js.map