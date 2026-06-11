"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.auditController = void 0;
const pool_1 = require("../../db/pool");
exports.auditController = {
    async list(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const limit = req.query.limit ? Number(String(req.query.limit)) : 50;
        const [rows] = await pool_1.pool.execute(`SELECT id, company_id, user_id, action, request_method, request_path, created_at
       FROM audit_logs
       WHERE company_id = ?
       ORDER BY id DESC
       LIMIT ?`, [companyId, limit]);
        return res.json({
            success: true,
            data: rows.map((r) => ({
                id: r.id,
                companyId: r.company_id,
                userId: r.user_id ? r.user_id : null,
                action: r.action,
                requestMethod: r.request_method,
                requestPath: r.request_path,
                createdAt: r.created_at.toISOString(),
            })),
        });
    },
};
//# sourceMappingURL=audit.controller.js.map