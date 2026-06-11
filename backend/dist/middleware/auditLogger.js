"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.auditLogger = void 0;
const pool_1 = require("../db/pool");
const auditLogger = (req, res, next) => {
    // Only log authenticated requests (company_id required in audit_logs)
    if (!req.user) {
        next();
        return;
    }
    const companyId = req.user.companyId;
    const userId = req.user.userId;
    const requestMethod = req.method;
    const requestPath = req.path;
    res.on("finish", () => {
        const action = `HTTP ${res.statusCode}`;
        void pool_1.pool.execute("INSERT INTO audit_logs (company_id, user_id, action, request_method, request_path) VALUES (?, ?, ?, ?, ?)", [companyId, userId, action, requestMethod, requestPath]);
    });
    next();
};
exports.auditLogger = auditLogger;
//# sourceMappingURL=auditLogger.js.map