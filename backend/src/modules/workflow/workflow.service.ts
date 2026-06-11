import { z } from "zod";

import { HttpError } from "../../utils/httpError";
import { workflowRepository } from "./workflow.repository";

const createSchema = z.object({
  entityType: z.string().min(2).max(50),
  entityId: z.coerce.number().int().positive(),
  action: z.string().min(2).max(50),
  note: z.string().max(255).optional(),
});

const decideSchema = z.object({
  note: z.string().max(255).optional(),
});

export const workflowService = {
  async listApprovals(companyId: number, input: { status?: string }): Promise<ReturnType<typeof workflowRepository.listApprovals>> {
    const parsedInput: { status?: string } = {};
    if (input.status) parsedInput.status = input.status;
    return workflowRepository.listApprovals(companyId, parsedInput);
  },

  async createApproval(companyId: number, input: unknown, requestedByUserId: number) {
    const parsed = createSchema.parse(input);
    return workflowRepository.createApproval({
      companyId,
      entityType: parsed.entityType,
      entityId: parsed.entityId,
      action: parsed.action,
      requestedByUserId,
      note: parsed.note ?? null,
    });
  },

  async approve(companyId: number, approvalId: number, decidedByUserId: number, input: unknown) {
    const parsed = decideSchema.parse(input);
    return workflowRepository.decideApproval({
      companyId,
      approvalId,
      status: "APPROVED",
      decidedByUserId,
      note: parsed.note ?? null,
    });
  },

  async reject(companyId: number, approvalId: number, decidedByUserId: number, input: unknown) {
    const parsed = decideSchema.parse(input);
    return workflowRepository.decideApproval({
      companyId,
      approvalId,
      status: "REJECTED",
      decidedByUserId,
      note: parsed.note ?? null,
    });
  },
};

