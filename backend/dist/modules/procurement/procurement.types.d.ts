export type PurchaseOrderStatus = "DRAFT" | "SENT" | "RECEIVED" | "INVOICED";
export type SupplierDto = {
    id: number;
    companyId: number;
    name: string;
    email: string | null;
    phone: string | null;
};
export type PurchaseOrderLineDto = {
    id: number;
    orderId: number;
    itemId: number;
    itemSku?: string;
    qty: number;
    unitPrice: number;
    lineTotal: number;
};
export type PurchaseOrderDto = {
    id: number;
    companyId: number;
    supplierId: number;
    supplierName: string;
    status: PurchaseOrderStatus;
    totalAmount: number;
    orderDate: string;
    memo: string | null;
    lines: PurchaseOrderLineDto[];
};
//# sourceMappingURL=procurement.types.d.ts.map