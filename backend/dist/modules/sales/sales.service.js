"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.salesService = void 0;
const zod_1 = require("zod");
const httpError_1 = require("../../utils/httpError");
const inventory_repository_1 = require("../inventory/inventory.repository");
const finance_repository_1 = require("../finance/finance.repository");
const sales_repository_1 = require("./sales.repository");
const leadCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(200),
    email: zod_1.z.string().email().optional(),
    phone: zod_1.z.string().max(50).optional(),
    source: zod_1.z.string().max(50).optional(),
});
const salesOrderCreateSchema = zod_1.z.object({
    customerId: zod_1.z.coerce.number().int().positive(),
    orderDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    memo: zod_1.z.string().optional(),
    lines: zod_1.z
        .array(zod_1.z.object({
        itemId: zod_1.z.coerce.number().int().positive(),
        qty: zod_1.z.coerce.number().positive(),
        price: zod_1.z.coerce.number().nonnegative(),
    }))
        .min(1),
});
exports.salesService = {
    async listLeads(companyId) {
        return sales_repository_1.salesRepository.listLeads(companyId);
    },
    async createLead(companyId, input) {
        const parsed = leadCreateSchema.parse(input);
        return sales_repository_1.salesRepository.createLead(companyId, {
            name: parsed.name,
            email: parsed.email ?? null,
            phone: parsed.phone ?? null,
            source: parsed.source ?? null,
        });
    },
    async convertLead(companyId, leadId) {
        try {
            const lead = await sales_repository_1.salesRepository.getLead(companyId, leadId);
            if (!lead)
                throw new httpError_1.HttpError(404, "Lead not found");
            return sales_repository_1.salesRepository.convertLeadToCustomer(companyId, leadId);
        }
        catch (e) {
            if (e instanceof httpError_1.HttpError)
                throw e;
            throw new httpError_1.HttpError(400, e instanceof Error ? e.message : "Conversion failed");
        }
    },
    async listCustomers(companyId) {
        return sales_repository_1.salesRepository.listCustomers(companyId);
    },
    async createSalesOrder(companyId, input) {
        const parsed = salesOrderCreateSchema.parse(input);
        const orderDate = parsed.orderDate ?? new Date().toISOString().slice(0, 10);
        // Basic existence checks for itemIds (inventory items exist for the company)
        for (const line of parsed.lines) {
            // inventoryRepository.getItem verifies company
            const item = await inventory_repository_1.inventoryRepository.getItem(companyId, line.itemId);
            if (!item)
                throw new httpError_1.HttpError(400, `Item not found: ${line.itemId}`);
        }
        return sales_repository_1.salesRepository.createSalesOrder({
            companyId,
            customerId: parsed.customerId,
            orderDate,
            memo: parsed.memo ?? null,
            lines: parsed.lines.map((l) => ({ itemId: l.itemId, qty: l.qty, price: l.price })),
        });
    },
    async listSalesOrders(companyId, input) {
        return sales_repository_1.salesRepository.listSalesOrders(companyId, input);
    },
    async confirmOrder(companyId, orderId) {
        const order = await sales_repository_1.salesRepository.getSalesOrder(companyId, orderId);
        if (!order)
            throw new httpError_1.HttpError(404, "Sales order not found");
        if (order.status !== "DRAFT")
            throw new httpError_1.HttpError(400, `Cannot confirm order in status ${order.status}`);
        const warehouses = await inventory_repository_1.inventoryRepository.listWarehouses(companyId);
        if (warehouses.length === 0)
            throw new httpError_1.HttpError(400, "No warehouses configured");
        const warehouseId = warehouses[0]?.id;
        if (!warehouseId)
            throw new httpError_1.HttpError(400, "No warehouses configured");
        // Aggregate qty per item to validate availability once per item
        const neededByItem = new Map();
        for (const line of order.lines) {
            neededByItem.set(line.itemId, (neededByItem.get(line.itemId) ?? 0) + line.qty);
        }
        for (const [itemId, neededQty] of neededByItem.entries()) {
            const available = await inventory_repository_1.inventoryRepository.getCurrentStock(companyId, itemId, warehouseId);
            if (available < neededQty) {
                throw new httpError_1.HttpError(400, `Insufficient stock for item ${itemId}. Available=${available}, required=${neededQty}`);
            }
        }
        return sales_repository_1.salesRepository.updateSalesOrderStatus(companyId, orderId, "CONFIRMED");
    },
    async fulfillOrder(companyId, orderId) {
        const order = await sales_repository_1.salesRepository.getSalesOrder(companyId, orderId);
        if (!order)
            throw new httpError_1.HttpError(404, "Sales order not found");
        if (order.status !== "CONFIRMED")
            throw new httpError_1.HttpError(400, `Cannot fulfill order in status ${order.status}`);
        const warehouses = await inventory_repository_1.inventoryRepository.listWarehouses(companyId);
        if (warehouses.length === 0)
            throw new httpError_1.HttpError(400, "No warehouses configured");
        const warehouseId = warehouses[0]?.id;
        if (!warehouseId)
            throw new httpError_1.HttpError(400, "No warehouses configured");
        // Issue stock for each line (negative qty movements handled inside repository)
        for (const line of order.lines) {
            const available = await inventory_repository_1.inventoryRepository.getCurrentStock(companyId, line.itemId, warehouseId);
            if (available < line.qty) {
                throw new httpError_1.HttpError(400, `Insufficient stock to fulfill item ${line.itemId}`);
            }
            await inventory_repository_1.inventoryRepository.createMovements({
                companyId,
                itemId: line.itemId,
                movementDate: order.orderDate,
                movementType: "ISSUE",
                qty: line.qty,
                warehouseId,
                referenceType: "SALES_ORDER",
                referenceId: order.id,
            });
        }
        return sales_repository_1.salesRepository.updateSalesOrderStatus(companyId, orderId, "FULFILLED");
    },
    async invoiceOrder(companyId, orderId) {
        const order = await sales_repository_1.salesRepository.getSalesOrder(companyId, orderId);
        if (!order)
            throw new httpError_1.HttpError(404, "Sales order not found");
        if (order.status !== "FULFILLED")
            throw new httpError_1.HttpError(400, `Cannot invoice order in status ${order.status}`);
        // MVP account mapping:
        // - First ASSET account is used as AR
        // - First REVENUE account is used as Revenue
        const accounts = await finance_repository_1.financeRepository.listChartOfAccounts(companyId);
        const arAccount = accounts.find((a) => a.type === "ASSET");
        const revenueAccount = accounts.find((a) => a.type === "REVENUE");
        if (!arAccount)
            throw new httpError_1.HttpError(400, "Missing ASSET account (AR) in chart of accounts");
        if (!revenueAccount)
            throw new httpError_1.HttpError(400, "Missing REVENUE account in chart of accounts");
        const totalAmount = Number(order.totalAmount.toFixed(2));
        const repoInput = {
            companyId,
            date: order.orderDate,
            lines: [
                { accountId: arAccount.id, debit: totalAmount, credit: 0 },
                { accountId: revenueAccount.id, debit: 0, credit: totalAmount },
            ],
            reference: `SALES_ORDER_${order.id}`,
            memo: `Invoice posted for sales order #${order.id}`,
        };
        await finance_repository_1.financeRepository.createJournalEntry(repoInput);
        return sales_repository_1.salesRepository.updateSalesOrderStatus(companyId, orderId, "INVOICED");
    },
};
//# sourceMappingURL=sales.service.js.map