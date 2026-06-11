"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.procurementService = void 0;
const zod_1 = require("zod");
const httpError_1 = require("../../utils/httpError");
const finance_repository_1 = require("../finance/finance.repository");
const inventory_repository_1 = require("../inventory/inventory.repository");
const procurement_repository_1 = require("./procurement.repository");
const supplierCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(200),
    email: zod_1.z.string().email().optional(),
    phone: zod_1.z.string().max(50).optional(),
});
const poCreateSchema = zod_1.z.object({
    supplierId: zod_1.z.coerce.number().int().positive(),
    orderDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    memo: zod_1.z.string().optional(),
    lines: zod_1.z
        .array(zod_1.z.object({
        itemId: zod_1.z.coerce.number().int().positive(),
        qty: zod_1.z.coerce.number().positive(),
        unitPrice: zod_1.z.coerce.number().nonnegative(),
    }))
        .min(1),
});
exports.procurementService = {
    async listSuppliers(companyId) {
        return procurement_repository_1.procurementRepository.listSuppliers(companyId);
    },
    async createSupplier(companyId, input) {
        const parsed = supplierCreateSchema.parse(input);
        return procurement_repository_1.procurementRepository.createSupplier(companyId, {
            name: parsed.name,
            email: parsed.email ?? null,
            phone: parsed.phone ?? null,
        });
    },
    async listPurchaseOrders(companyId, input) {
        return procurement_repository_1.procurementRepository.listPurchaseOrders(companyId, input);
    },
    async createPurchaseOrder(companyId, input) {
        const parsed = poCreateSchema.parse(input);
        const orderDate = parsed.orderDate ?? new Date().toISOString().slice(0, 10);
        // Ensure referenced inventory items exist for this company
        for (const line of parsed.lines) {
            const item = await inventory_repository_1.inventoryRepository.getItem(companyId, line.itemId);
            if (!item)
                throw new httpError_1.HttpError(400, `Item not found: ${line.itemId}`);
        }
        return procurement_repository_1.procurementRepository.createPurchaseOrder({
            companyId,
            supplierId: parsed.supplierId,
            orderDate,
            memo: parsed.memo ?? null,
            lines: parsed.lines.map((l) => ({ itemId: l.itemId, qty: l.qty, unitPrice: l.unitPrice })),
        });
    },
    async sendOrder(companyId, orderId) {
        return procurement_repository_1.procurementRepository.updatePurchaseOrderStatus(companyId, orderId, "SENT");
    },
    async receiveOrder(companyId, orderId) {
        const po = await procurement_repository_1.procurementRepository.getPurchaseOrder(companyId, orderId);
        if (!po)
            throw new httpError_1.HttpError(404, "Purchase order not found");
        if (po.status !== "SENT")
            throw new httpError_1.HttpError(400, `Cannot receive order in status ${po.status}`);
        const warehouses = await inventory_repository_1.inventoryRepository.listWarehouses(companyId);
        const warehouseId = warehouses[0]?.id;
        if (!warehouseId)
            throw new httpError_1.HttpError(400, "No warehouses configured");
        // Receive adds stock for each line
        for (const line of po.lines) {
            await inventory_repository_1.inventoryRepository.createMovements({
                companyId,
                itemId: line.itemId,
                movementDate: po.orderDate,
                movementType: "RECEIPT",
                qty: line.qty,
                warehouseId,
                referenceType: "PURCHASE_ORDER",
                referenceId: po.id,
            });
        }
        return procurement_repository_1.procurementRepository.updatePurchaseOrderStatus(companyId, orderId, "RECEIVED");
    },
    async invoiceOrder(companyId, orderId) {
        const po = await procurement_repository_1.procurementRepository.getPurchaseOrder(companyId, orderId);
        if (!po)
            throw new httpError_1.HttpError(404, "Purchase order not found");
        if (po.status !== "RECEIVED")
            throw new httpError_1.HttpError(400, `Cannot invoice order in status ${po.status}`);
        const accounts = await finance_repository_1.financeRepository.listChartOfAccounts(companyId);
        const expenseAccount = accounts.find((a) => a.type === "EXPENSE");
        const apAccount = accounts.find((a) => a.type === "LIABILITY");
        if (!expenseAccount)
            throw new httpError_1.HttpError(400, "Missing EXPENSE account in chart of accounts");
        if (!apAccount)
            throw new httpError_1.HttpError(400, "Missing LIABILITY account in chart of accounts");
        const totalAmount = Number(po.totalAmount.toFixed(2));
        const repoInput = {
            companyId,
            date: po.orderDate,
            lines: [
                { accountId: expenseAccount.id, debit: totalAmount, credit: 0 },
                { accountId: apAccount.id, debit: 0, credit: totalAmount },
            ],
            reference: `PURCHASE_ORDER_${po.id}`,
            memo: `Invoice posted for purchase order #${po.id}`,
        };
        await finance_repository_1.financeRepository.createJournalEntry(repoInput);
        return procurement_repository_1.procurementRepository.updatePurchaseOrderStatus(companyId, orderId, "INVOICED");
    },
};
//# sourceMappingURL=procurement.service.js.map