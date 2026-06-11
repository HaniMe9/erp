export type LeadStatus = "NEW" | "QUALIFIED" | "CONVERTED" | "LOST";
export type SalesOrderStatus = "DRAFT" | "CONFIRMED" | "FULFILLED" | "INVOICED";
export type LeadDto = {
    id: number;
    companyId: number;
    name: string;
    email: string | null;
    phone: string | null;
    status: LeadStatus;
    source: string | null;
};
export type CustomerDto = {
    id: number;
    companyId: number;
    name: string;
    email: string | null;
    phone: string | null;
};
export type SalesOrderLineInput = {
    itemId: number;
    qty: number;
    price: number;
};
export type SalesOrderLineDto = {
    id: number;
    orderId: number;
    itemId: number;
    itemSku?: string;
    qty: number;
    price: number;
    lineTotal: number;
};
export type SalesOrderDto = {
    id: number;
    companyId: number;
    customerId: number;
    customerName: string;
    status: SalesOrderStatus;
    totalAmount: number;
    orderDate: string;
    memo: string | null;
    lines: SalesOrderLineDto[];
};
//# sourceMappingURL=sales.types.d.ts.map