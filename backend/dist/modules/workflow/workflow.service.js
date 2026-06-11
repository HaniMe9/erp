"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workflowService = void 0;
const zod_1 = require("zod");
const workflow_repository_1 = require("./workflow.repository");
const createSchema = zod_1.z.object({
    entityType: zod_1.z.string().min(2).max(50),
    entityId: zod_1.z.coerce.number().int().positive(),
    action: zod_1.z.string().min(2).max(50),
    note: zod_1.z.string().max(255).optional(),
});
const decideSchema = zod_1.z.object({
    note: zod_1.z.string().max(255).optional(),
});
exports.workflowService = {
    async listApprovals(companyId, input) {
        const parsedInput = {};
        if (input.status)
            parsedInput.status = input.status;
        return workflow_repository_1.workflowRepository.listApprovals(companyId, parsedInput);
    },
    async createApproval(companyId, input, requestedByUserId) {
        const parsed = createSchema.parse(input);
        return workflow_repository_1.workflowRepository.createApproval({
            companyId,
            entityType: parsed.entityType,
            entityId: parsed.entityId,
            action: parsed.action,
            requestedByUserId,
            note: parsed.note ?? null,
        });
    },
    async approve(companyId, approvalId, decidedByUserId, input) {
        const parsed = decideSchema.parse(input);
        return workflow_repository_1.workflowRepository.decideApproval({
            companyId,
            approvalId,
            status: "APPROVED",
            decidedByUserId,
            note: parsed.note ?? null,
        });
    },
    async reject(companyId, approvalId, decidedByUserId, input) {
        const parsed = decideSchema.parse(input);
        return workflow_repository_1.workflowRepository.decideApproval({
            companyId,
            approvalId,
            status: "REJECTED",
            decidedByUserId,
            note: parsed.note ?? null,
        });
    },
};
//# sourceMappingURL=workflow.service.js.map