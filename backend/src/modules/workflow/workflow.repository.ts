import { pool } from "../../db/pool";

import type { ApprovalDto, ApprovalStatus } from "./workflow.types";

export const workflowRepository = {
  async listApprovals(companyId: number, input: { status?: string; limit?: number }): Promise<ApprovalDto[]> {
    const limit = input.limit ?? 50;
    const status = input.status;
    const where: string[] = ["a.company_id = ?"];
    const params: any[] = [companyId];
    if (status) {
      where.push("a.status = ?");
      params.push(status);
    }
    const [rows] = await pool.execute(
      `SELECT a.id, a.company_id, a.entity_type, a.entity_id, a.action, a.status,
              a.requested_by_user_id, a.decided_by_user_id, a.note, a.created_at, a.decided_at
       FROM approvals a
       WHERE ${where.join(" AND ")}
       ORDER BY a.id DESC
       LIMIT ?`,
      [...params, limit],
    );

    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      entityType: r.entity_type as string,
      entityId: r.entity_id as number,
      action: r.action as string,
      status: r.status as ApprovalStatus,
      requestedByUserId: r.requested_by_user_id ? (r.requested_by_user_id as number) : null,
      decidedByUserId: r.decided_by_user_id ? (r.decided_by_user_id as number) : null,
      note: r.note as string | null,
      createdAt: (r.created_at as Date).toISOString(),
      decidedAt: r.decided_at ? (r.decided_at as Date).toISOString() : null,
    }));
  },

  async createApproval(input: {
    companyId: number;
    entityType: string;
    entityId: number;
    action: string;
    requestedByUserId: number;
    note?: string | null;
  }): Promise<ApprovalDto> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.execute(
        `INSERT INTO approvals
         (company_id, entity_type, entity_id, action, status, requested_by_user_id, note)
         VALUES (?, ?, ?, ?, 'PENDING', ?, ?)`,
        [input.companyId, input.entityType, input.entityId, input.action, input.requestedByUserId, input.note ?? null],
      );
      const id = (result as any).insertId as number;
      await conn.commit();
      const list = await this.listApprovals(input.companyId, { limit: 1_000 });
      const created = list.find((a) => a.id === id);
      if (!created) throw new Error("Approval not found after create");
      return created;
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },

  async decideApproval(input: {
    companyId: number;
    approvalId: number;
    status: Exclude<ApprovalStatus, "PENDING">;
    decidedByUserId: number;
    note?: string | null;
  }): Promise<ApprovalDto> {
    await pool.execute(
      `UPDATE approvals
       SET status = ?, decided_by_user_id = ?, note = ?, decided_at = NOW()
       WHERE company_id = ? AND id = ?`,
      [input.status, input.decidedByUserId, input.note ?? null, input.companyId, input.approvalId],
    );
    const list = await this.listApprovals(input.companyId, { limit: 1_000 });
    const updated = list.find((a) => a.id === input.approvalId);
    if (!updated) throw new Error("Approval not found after update");
    return updated;
  },
};

