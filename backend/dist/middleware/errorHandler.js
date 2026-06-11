"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const zod_1 = require("zod");
const errorHandler = (err, _req, res, _next) => {
    if (err instanceof zod_1.ZodError) {
        return res.status(400).json({
            success: false,
            error: {
                message: "Validation error",
                details: err.flatten(),
            },
        });
    }
    const status = typeof err?.status === "number" ? err.status : 500;
    const message = err?.message || "Internal server error";
    return res.status(status).json({
        success: false,
        error: { message },
    });
};
exports.errorHandler = errorHandler;
//# sourceMappingURL=errorHandler.js.map