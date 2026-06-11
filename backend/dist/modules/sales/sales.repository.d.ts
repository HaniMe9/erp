import type { CustomerDto, LeadDto, SalesOrderDto, SalesOrderStatus } from "./sales.types";
export declare const salesRepository: {
    listLeads(companyId: number): Promise<LeadDto[]>;
    getLead(companyId: number, id: number): Promise<LeadDto | null>;
    createLead(companyId: number, input: {
        name: string;
        email?: string | null;
        phone?: string | null;
        source?: string | null;
    }): Promise<LeadDto>;
    convertLeadToCustomer(companyId: number, leadId: number): Promise<{
        lead: LeadDto;
        customer: CustomerDto;
    }>;
    listCustomers(companyId: number): Promise<CustomerDto[]>;
    getCustomer(companyId: number, id: number): Promise<CustomerDto | null>;
    getSalesOrder(companyId: number, orderId: number): Promise<SalesOrderDto | null>;
    listSalesOrders(companyId: number, input: {
        limit?: number;
    }): Promise<SalesOrderDto[]>;
    createSalesOrder(input: {
        companyId: number;
        customerId: number;
        orderDate: string;
        memo?: string | null;
        lines: {
            itemId: number;
            qty: number;
            price: number;
        }[];
    }): Promise<SalesOrderDto>;
    updateSalesOrderStatus(companyId: number, orderId: number, nextStatus: SalesOrderStatus): Promise<SalesOrderDto>;
};
//# sourceMappingURL=sales.repository.d.ts.map