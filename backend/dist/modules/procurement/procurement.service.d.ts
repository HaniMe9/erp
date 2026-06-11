import type { PurchaseOrderDto } from "./procurement.types";
export declare const procurementService: {
    listSuppliers(companyId: number): Promise<import("./procurement.types").SupplierDto[]>;
    createSupplier(companyId: number, input: unknown): Promise<import("./procurement.types").SupplierDto>;
    listPurchaseOrders(companyId: number, input: {
        limit?: number;
    }): Promise<PurchaseOrderDto[]>;
    createPurchaseOrder(companyId: number, input: unknown): Promise<PurchaseOrderDto>;
    sendOrder(companyId: number, orderId: number): Promise<PurchaseOrderDto>;
    receiveOrder(companyId: number, orderId: number): Promise<PurchaseOrderDto>;
    invoiceOrder(companyId: number, orderId: number): Promise<PurchaseOrderDto>;
};
//# sourceMappingURL=procurement.service.d.ts.map