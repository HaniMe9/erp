import type { Request, Response } from "express";

import { pool } from "../../db/pool";

export const auditController = {
  async list(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
    const limit = req.query.limit ? Number(String(req.query.limit)) : 50;
    const [rows] = await pool.execute(
      `SELECT id, company_id, user_id, action, request_method, request_path, created_at
       FROM audit_logs
       WHERE company_id = ?
       ORDER BY id DESC
       LIMIT ?`,
      [companyId, limit],
    );
    return res.json({
      success: true,
      data: (rows as any[]).map((r) => ({
        id: r.id as number,
        companyId: r.company_id as number,
        userId: r.user_id ? (r.user_id as number) : null,
        action: r.action as string,
        requestMethod: r.request_method as string,
        requestPath: r.request_path as string,
        createdAt: (r.created_at as Date).toISOString(),
      })),
    });
  },
};

