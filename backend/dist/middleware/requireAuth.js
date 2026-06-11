"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRole = exports.requireAuth = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const parseBearerToken = (req) => {
    const header = req.header("authorization");
    if (!header)
        return null;
    const [scheme, token] = header.split(" ");
    if (!scheme || scheme.toLowerCase() !== "bearer" || !token)
        return null;
    return token;
};
const requireAuth = (req, res, next) => {
    const token = parseBearerToken(req);
    if (!token)
        return res.status(401).json({ success: false, error: { message: "Missing token" } });
    try {
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_ACCESS_SECRET);
        req.user = {
            userId: decoded.userId,
            companyId: decoded.companyId,
            roles: decoded.roles,
        };
        next();
    }
    catch {
        return res.status(401).json({ success: false, error: { message: "Invalid/expired token" } });
    }
};
exports.requireAuth = requireAuth;
const requireRole = (...allowed) => (req, res, next) => {
    const roles = req.user?.roles ?? [];
    const ok = allowed.some((r) => roles.includes(r));
    if (!ok)
        return res.status(403).json({ success: false, error: { message: "Forbidden" } });
    next();
};
exports.requireRole = requireRole;
//# sourceMappingURL=requireAuth.js.map