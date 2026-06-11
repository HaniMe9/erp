import type { CustomerDto, LeadDto, SalesOrderDto } from "./sales.types";
export declare const salesService: {
    listLeads(companyId: number): Promise<LeadDto[]>;
    createLead(companyId: number, input: unknown): Promise<LeadDto>;
    convertLead(companyId: number, leadId: number): Promise<{
        lead: LeadDto;
        customer: CustomerDto;
    }>;
    listCustomers(companyId: number): Promise<CustomerDto[]>;
    createSalesOrder(companyId: number, input: unknown): Promise<SalesOrderDto>;
    listSalesOrders(companyId: number, input: {
        limit?: number;
    }): Promise<SalesOrderDto[]>;
    confirmOrder(companyId: number, orderId: number): Promise<SalesOrderDto>;
    fulfillOrder(companyId: number, orderId: number): Promise<SalesOrderDto>;
    invoiceOrder(companyId: number, orderId: number): Promise<SalesOrderDto>;
};
//# sourceMappingURL=sales.service.d.ts.map