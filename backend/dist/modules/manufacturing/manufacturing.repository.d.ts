import type { BomDto, BomStatus, WorkOrderDto, WorkOrderStatus } from "./manufacturing.types";
export declare const manufacturingRepository: {
    listBoms(companyId: number): Promise<BomDto[]>;
    getBomByFinishedItem(companyId: number, finishedItemId: number): Promise<BomDto | null>;
    createOrReplaceBom(input: {
        companyId: number;
        finishedItemId: number;
        name: string;
        status: BomStatus;
        lines: {
            componentItemId: number;
            qtyPer: number;
            sortOrder: number;
        }[];
    }): Promise<BomDto>;
    listWorkOrders(companyId: number, input: {
        limit?: number;
    }): Promise<WorkOrderDto[]>;
    getWorkOrder(companyId: number, orderId: number): Promise<WorkOrderDto | null>;
    createWorkOrder(input: {
        companyId: number;
        finishedItemId: number;
        qtyPlanned: number;
        orderDate: string;
        memo?: string | null;
    }): Promise<WorkOrderDto>;
    setWorkOrderStatus(companyId: number, orderId: number, status: WorkOrderStatus, qtyCompleted?: number | null): Promise<WorkOrderDto>;
};
//# sourceMappingURL=manufacturing.repository.d.ts.map