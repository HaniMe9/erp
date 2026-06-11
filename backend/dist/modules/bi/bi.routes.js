"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.biRouter = void 0;
const express_1 = require("express");
const requireAuth_1 = require("../../middleware/requireAuth");
const bi_controller_1 = require("./bi.controller");
exports.biRouter = (0, express_1.Router)();
exports.biRouter.get("/kpis", requireAuth_1.requireAuth, (req, res, next) => {
    bi_controller_1.biController.kpis(req, res).catch(next);
});
//# sourceMappingURL=bi.routes.js.map