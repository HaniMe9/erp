"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inventoryService = void 0;
const zod_1 = require("zod");
const httpError_1 = require("../../utils/httpError");
const inventory_repository_1 = require("./inventory.repository");
const itemCreateSchema = zod_1.z.object({
    sku: zod_1.z.string().min(1).max(60),
    name: zod_1.z.string().min(2).max(200),
    category: zod_1.z.string().max(100).optional(),
    uomCode: zod_1.z.string().min(1).max(20).optional(),
    costMethod: zod_1.z.string().max(30).optional().default("STANDARD"),
});
const itemUpdateSchema = itemCreateSchema.extend({
    id: zod_1.z.coerce.number().int().positive(),
});
const warehouseCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(200),
    location: zod_1.z.string().max(200).optional(),
});
const warehouseUpdateSchema = warehouseCreateSchema.extend({
    id: zod_1.z.coerce.number().int().positive(),
});
const movementCreateSchema = zod_1.z
    .object({
    movementType: zod_1.z.enum(["RECEIPT", "ISSUE", "TRANSFER"]),
    itemId: zod_1.z.coerce.number().int().positive(),
    qty: zod_1.z.coerce.number().positive(),
    movementDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    referenceType: zod_1.z.string().max(50).optional(),
    referenceId: zod_1.z.coerce.number().int().positive().optional(),
    warehouseId: zod_1.z.coerce.number().int().positive().optional(),
    fromWarehouseId: zod_1.z.coerce.number().int().positive().optional(),
    toWarehouseId: zod_1.z.coerce.number().int().positive().optional(),
})
    .superRefine((v, ctx) => {
    if (v.movementType === "RECEIPT" || v.movementType === "ISSUE") {
        if (!v.warehouseId)
            ctx.addIssue({ code: "custom", message: "warehouseId is required", path: ["warehouseId"] });
    }
    if (v.movementType === "TRANSFER") {
        if (!v.fromWarehouseId)
            ctx.addIssue({ code: "custom", message: "fromWarehouseId is required", path: ["fromWarehouseId"] });
        if (!v.toWarehouseId)
            ctx.addIssue({ code: "custom", message: "toWarehouseId is required", path: ["toWarehouseId"] });
    }
});
exports.inventoryService = {
    async listItems(companyId) {
        return inventory_repository_1.inventoryRepository.listItems(companyId);
    },
    async createItem(companyId, input) {
        const parsed = itemCreateSchema.parse(input);
        const repoInput = {
            companyId,
            sku: parsed.sku,
            name: parsed.name,
            category: parsed.category ?? null,
            costMethod: parsed.costMethod,
        };
        if (parsed.uomCode)
            repoInput.uomCode = parsed.uomCode;
        return inventory_repository_1.inventoryRepository.createItem(repoInput);
    },
    async updateItem(companyId, id, input) {
        const parsed = itemUpdateSchema.parse({ id, ...input });
        // Ensure item exists
        const existing = await inventory_repository_1.inventoryRepository.getItem(companyId, parsed.id);
        if (!existing)
            throw new httpError_1.HttpError(404, "Item not found");
        const repoInput = {
            companyId,
            id: parsed.id,
            sku: parsed.sku,
            name: parsed.name,
            category: parsed.category ?? null,
            costMethod: parsed.costMethod,
        };
        if (parsed.uomCode)
            repoInput.uomCode = parsed.uomCode;
        return inventory_repository_1.inventoryRepository.updateItem(repoInput);
    },
    async deleteItem(companyId, id) {
        const existing = await inventory_repository_1.inventoryRepository.getItem(companyId, id);
        if (!existing)
            throw new httpError_1.HttpError(404, "Item not found");
        await inventory_repository_1.inventoryRepository.deleteItem(companyId, id);
    },
    async listWarehouses(companyId) {
        return inventory_repository_1.inventoryRepository.listWarehouses(companyId);
    },
    async createWarehouse(companyId, input) {
        const parsed = warehouseCreateSchema.parse(input);
        return inventory_repository_1.inventoryRepository.createWarehouse({ companyId, name: parsed.name, location: parsed.location ?? null });
    },
    async updateWarehouse(companyId, id, input) {
        const parsed = warehouseUpdateSchema.parse({ id, ...input });
        // Ensure exists
        const existing = await inventory_repository_1.inventoryRepository.listWarehouses(companyId);
        if (!existing.some((w) => w.id === parsed.id))
            throw new httpError_1.HttpError(404, "Warehouse not found");
        return inventory_repository_1.inventoryRepository.updateWarehouse({ companyId, id: parsed.id, name: parsed.name, location: parsed.location ?? null });
    },
    async deleteWarehouse(companyId, id) {
        const existing = await inventory_repository_1.inventoryRepository.listWarehouses(companyId);
        if (!existing.some((w) => w.id === id))
            throw new httpError_1.HttpError(404, "Warehouse not found");
        await inventory_repository_1.inventoryRepository.deleteWarehouse(companyId, id);
    },
    async stockOverview(companyId, itemId) {
        const item = await inventory_repository_1.inventoryRepository.getItem(companyId, itemId);
        if (!item)
            throw new httpError_1.HttpError(404, "Item not found");
        return inventory_repository_1.inventoryRepository.stockOverview(companyId, itemId);
    },
    async listMovements(companyId, input) {
        return inventory_repository_1.inventoryRepository.listMovements(companyId, input);
    },
    async createMovement(companyId, input) {
        const parsed = movementCreateSchema.parse(input);
        const movementDate = parsed.movementDate ?? new Date().toISOString().slice(0, 10);
        const item = await inventory_repository_1.inventoryRepository.getItem(companyId, parsed.itemId);
        if (!item)
            throw new httpError_1.HttpError(404, "Item not found");
        const referenceType = parsed.referenceType ?? undefined;
        const referenceId = parsed.referenceId;
        const qty = parsed.qty;
        const requiredStockCheck = parsed.movementType === "ISSUE" || parsed.movementType === "TRANSFER";
        const fromWarehouseId = parsed.movementType === "TRANSFER" ? parsed.fromWarehouseId : parsed.warehouseId;
        const toWarehouseId = parsed.movementType === "TRANSFER" ? parsed.toWarehouseId : undefined;
        if (requiredStockCheck && fromWarehouseId) {
            // Enough stock check for ISSUE and TRANSFER (source side)
            const current = await inventory_repository_1.inventoryRepository.getCurrentStock(companyId, parsed.itemId, fromWarehouseId);
            if (current < qty)
                throw new httpError_1.HttpError(400, `Insufficient stock. Available=${current}, required=${qty}`);
        }
        if (parsed.movementType === "RECEIPT") {
            const warehouseId = parsed.warehouseId;
            if (!warehouseId)
                throw new httpError_1.HttpError(400, "warehouseId is required");
            return inventory_repository_1.inventoryRepository.createMovements({
                companyId,
                itemId: parsed.itemId,
                movementDate,
                movementType: "RECEIPT",
                qty,
                warehouseId,
                ...(referenceType ? { referenceType } : {}),
                ...(referenceId ? { referenceId } : {}),
            });
        }
        if (parsed.movementType === "ISSUE") {
            const warehouseId = parsed.warehouseId;
            if (!warehouseId)
                throw new httpError_1.HttpError(400, "warehouseId is required");
            return inventory_repository_1.inventoryRepository.createMovements({
                companyId,
                itemId: parsed.itemId,
                movementDate,
                movementType: "ISSUE",
                qty,
                warehouseId,
                ...(referenceType ? { referenceType } : {}),
                ...(referenceId ? { referenceId } : {}),
            });
        }
        // TRANSFER
        const from = parsed.fromWarehouseId;
        const to = parsed.toWarehouseId;
        if (!from || !to)
            throw new httpError_1.HttpError(400, "fromWarehouseId and toWarehouseId are required");
        return inventory_repository_1.inventoryRepository.createMovements({
            companyId,
            itemId: parsed.itemId,
            movementDate,
            movementType: "TRANSFER",
            qty,
            fromWarehouseId: from,
            toWarehouseId: to,
            ...(referenceType ? { referenceType } : {}),
            ...(referenceId ? { referenceId } : {}),
        });
    },
};
//# sourceMappingURL=inventory.service.js.map