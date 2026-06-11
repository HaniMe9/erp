import type { PurchaseOrderDto, PurchaseOrderStatus, SupplierDto } from "./procurement.types";
export declare const procurementRepository: {
    listSuppliers(companyId: number): Promise<SupplierDto[]>;
    createSupplier(companyId: number, input: {
        name: string;
        email?: string | null;
        phone?: string | null;
    }): Promise<SupplierDto>;
    getSupplier(companyId: number, supplierId: number): Promise<SupplierDto | null>;
    updateSupplier(companyId: number, supplierId: number, input: {
        name: string;
        email?: string | null;
        phone?: string | null;
    }): Promise<void>;
    deleteSupplier(companyId: number, supplierId: number): Promise<void>;
    listPurchaseOrders(companyId: number, input: {
        limit?: number;
    }): Promise<PurchaseOrderDto[]>;
    getPurchaseOrder(companyId: number, orderId: number): Promise<PurchaseOrderDto | null>;
    createPurchaseOrder(input: {
        companyId: number;
        supplierId: number;
        orderDate: string;
        memo?: string | null;
        lines: {
            itemId: number;
            qty: number;
            unitPrice: number;
        }[];
    }): Promise<PurchaseOrderDto>;
    updatePurchaseOrderStatus(companyId: number, orderId: number, nextStatus: PurchaseOrderStatus): Promise<PurchaseOrderDto>;
};
//# sourceMappingURL=procurement.repository.d.ts.map