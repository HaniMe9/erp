export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ApprovalDto = {
    id: number;
    companyId: number;
    entityType: string;
    entityId: number;
    action: string;
    status: ApprovalStatus;
    requestedByUserId: number | null;
    decidedByUserId: number | null;
    note: string | null;
    createdAt: string;
    decidedAt: string | null;
};
//# sourceMappingURL=workflow.types.d.ts.map