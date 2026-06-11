export type BomStatus = "ACTIVE" | "INACTIVE";
export type WorkOrderStatus = "PLANNED" | "IN_PROGRESS" | "COMPLETED";
export type BomLineDto = {
    id: number;
    bomId: number;
    componentItemId: number;
    componentSku: string;
    componentName: string;
    qtyPer: number;
    sortOrder: number;
};
export type BomDto = {
    id: number;
    companyId: number;
    finishedItemId: number;
    finishedSku: string;
    finishedName: string;
    name: string;
    status: BomStatus;
    lines: BomLineDto[];
};
export type WorkOrderDto = {
    id: number;
    companyId: number;
    finishedItemId: number;
    finishedSku: string;
    finishedName: string;
    status: WorkOrderStatus;
    qtyPlanned: number;
    qtyCompleted: number | null;
    orderDate: string;
    memo: string | null;
};
//# sourceMappingURL=manufacturing.types.d.ts.map