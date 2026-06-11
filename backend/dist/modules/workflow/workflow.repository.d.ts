import type { ApprovalDto, ApprovalStatus } from "./workflow.types";
export declare const workflowRepository: {
    listApprovals(companyId: number, input: {
        status?: string;
        limit?: number;
    }): Promise<ApprovalDto[]>;
    createApproval(input: {
        companyId: number;
        entityType: string;
        entityId: number;
        action: string;
        requestedByUserId: number;
        note?: string | null;
    }): Promise<ApprovalDto>;
    decideApproval(input: {
        companyId: number;
        approvalId: number;
        status: Exclude<ApprovalStatus, "PENDING">;
        decidedByUserId: number;
        note?: string | null;
    }): Promise<ApprovalDto>;
};
//# sourceMappingURL=workflow.repository.d.ts.map