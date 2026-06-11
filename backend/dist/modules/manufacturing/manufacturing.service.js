"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.manufacturingService = void 0;
const zod_1 = require("zod");
const httpError_1 = require("../../utils/httpError");
const inventory_repository_1 = require("../inventory/inventory.repository");
const manufacturing_repository_1 = require("./manufacturing.repository");
const bomCreateSchema = zod_1.z.object({
    finishedItemId: zod_1.z.coerce.number().int().positive(),
    name: zod_1.z.string().min(2).max(200),
    status: zod_1.z.enum(["ACTIVE", "INACTIVE"]).optional().default("ACTIVE"),
    lines: zod_1.z
        .array(zod_1.z.object({
        componentItemId: zod_1.z.coerce.number().int().positive(),
        qtyPer: zod_1.z.coerce.number().positive(),
    }))
        .min(1),
});
const workOrderCreateSchema = zod_1.z.object({
    finishedItemId: zod_1.z.coerce.number().int().positive(),
    qtyPlanned: zod_1.z.coerce.number().positive(),
    orderDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    memo: zod_1.z.string().optional(),
});
exports.manufacturingService = {
    async listBoms(companyId) {
        return manufacturing_repository_1.manufacturingRepository.listBoms(companyId);
    },
    async createBom(companyId, input) {
        const parsed = bomCreateSchema.parse(input);
        const lines = parsed.lines.map((l, idx) => ({
            componentItemId: l.componentItemId,
            qtyPer: l.qtyPer,
            sortOrder: idx,
        }));
        // ensure items exist
        const finished = await inventory_repository_1.inventoryRepository.getItem(companyId, parsed.finishedItemId);
        if (!finished)
            throw new httpError_1.HttpError(400, "Finished item not found");
        for (const line of parsed.lines) {
            const c = await inventory_repository_1.inventoryRepository.getItem(companyId, line.componentItemId);
            if (!c)
                throw new httpError_1.HttpError(400, `Component item not found: ${line.componentItemId}`);
        }
        return manufacturing_repository_1.manufacturingRepository.createOrReplaceBom({
            companyId,
            finishedItemId: parsed.finishedItemId,
            name: parsed.name,
            status: parsed.status,
            lines,
        });
    },
    async listWorkOrders(companyId, input) {
        return manufacturing_repository_1.manufacturingRepository.listWorkOrders(companyId, input);
    },
    async createWorkOrder(companyId, input) {
        const parsed = workOrderCreateSchema.parse(input);
        const orderDate = parsed.orderDate ?? new Date().toISOString().slice(0, 10);
        // Ensure BOM exists for finished item
        const bom = await manufacturing_repository_1.manufacturingRepository.getBomByFinishedItem(companyId, parsed.finishedItemId);
        if (!bom)
            throw new httpError_1.HttpError(400, "No BOM found for finished item");
        return manufacturing_repository_1.manufacturingRepository.createWorkOrder({
            companyId,
            finishedItemId: parsed.finishedItemId,
            qtyPlanned: parsed.qtyPlanned,
            orderDate,
            memo: parsed.memo ?? null,
        });
    },
    async startWorkOrder(companyId, orderId) {
        const wo = await manufacturing_repository_1.manufacturingRepository.getWorkOrder(companyId, orderId);
        if (!wo)
            throw new httpError_1.HttpError(404, "Work order not found");
        if (wo.status !== "PLANNED")
            throw new httpError_1.HttpError(400, `Cannot start in status ${wo.status}`);
        return manufacturing_repository_1.manufacturingRepository.setWorkOrderStatus(companyId, orderId, "IN_PROGRESS");
    },
    async completeWorkOrder(companyId, orderId) {
        const wo = await manufacturing_repository_1.manufacturingRepository.getWorkOrder(companyId, orderId);
        if (!wo)
            throw new httpError_1.HttpError(404, "Work order not found");
        if (wo.status !== "IN_PROGRESS")
            throw new httpError_1.HttpError(400, `Cannot complete in status ${wo.status}`);
        const bom = await manufacturing_repository_1.manufacturingRepository.getBomByFinishedItem(companyId, wo.finishedItemId);
        if (!bom)
            throw new httpError_1.HttpError(400, "BOM missing for finished item");
        if (bom.lines.length === 0)
            throw new httpError_1.HttpError(400, "BOM has no lines");
        const warehouses = await inventory_repository_1.inventoryRepository.listWarehouses(companyId);
        const warehouseId = warehouses[0]?.id;
        if (!warehouseId)
            throw new httpError_1.HttpError(400, "No warehouses configured");
        // Compute required component quantities
        const neededByComponent = new Map();
        for (const line of bom.lines) {
            neededByComponent.set(line.componentItemId, (neededByComponent.get(line.componentItemId) ?? 0) + line.qtyPer * wo.qtyPlanned);
        }
        // Validate stock availability (MVP uses single warehouse)
        for (const [componentId, requiredQty] of neededByComponent.entries()) {
            const available = await inventory_repository_1.inventoryRepository.getCurrentStock(companyId, componentId, warehouseId);
            if (available < requiredQty) {
                throw new httpError_1.HttpError(400, `Insufficient stock for component ${componentId}. Available=${available}, required=${requiredQty}`);
            }
        }
        // Consume components
        for (const [componentId, requiredQty] of neededByComponent.entries()) {
            await inventory_repository_1.inventoryRepository.createMovements({
                companyId,
                itemId: componentId,
                movementDate: wo.orderDate,
                movementType: "ISSUE",
                qty: requiredQty,
                warehouseId,
                referenceType: "WORK_ORDER",
                referenceId: wo.id,
            });
        }
        // Receive finished goods
        await inventory_repository_1.inventoryRepository.createMovements({
            companyId,
            itemId: wo.finishedItemId,
            movementDate: wo.orderDate,
            movementType: "RECEIPT",
            qty: wo.qtyPlanned,
            warehouseId,
            referenceType: "WORK_ORDER",
            referenceId: wo.id,
        });
        // TODO: production costing into finance (phase 2)
        // for now, only inventory is updated.
        return manufacturing_repository_1.manufacturingRepository.setWorkOrderStatus(companyId, orderId, "COMPLETED", wo.qtyPlanned);
    },
};
//# sourceMappingURL=manufacturing.service.js.map