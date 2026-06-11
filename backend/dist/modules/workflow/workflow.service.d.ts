import { workflowRepository } from "./workflow.repository";
export declare const workflowService: {
    listApprovals(companyId: number, input: {
        status?: string;
    }): Promise<ReturnType<typeof workflowRepository.listApprovals>>;
    createApproval(companyId: number, input: unknown, requestedByUserId: number): Promise<import("./workflow.types").ApprovalDto>;
    approve(companyId: number, approvalId: number, decidedByUserId: number, input: unknown): Promise<import("./workflow.types").ApprovalDto>;
    reject(companyId: number, approvalId: number, decidedByUserId: number, input: unknown): Promise<import("./workflow.types").ApprovalDto>;
};
//# sourceMappingURL=workflow.service.d.ts.map