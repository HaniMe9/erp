import type { WorkOrderDto } from "./manufacturing.types";
export declare const manufacturingService: {
    listBoms(companyId: number): Promise<import("./manufacturing.types").BomDto[]>;
    createBom(companyId: number, input: unknown): Promise<import("./manufacturing.types").BomDto>;
    listWorkOrders(companyId: number, input: {
        limit?: number;
    }): Promise<WorkOrderDto[]>;
    createWorkOrder(companyId: number, input: unknown): Promise<WorkOrderDto>;
    startWorkOrder(companyId: number, orderId: number): Promise<WorkOrderDto>;
    completeWorkOrder(companyId: number, orderId: number): Promise<WorkOrderDto>;
};
//# sourceMappingURL=manufacturing.service.d.ts.map