"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scmService = void 0;
const zod_1 = require("zod");
const httpError_1 = require("../../utils/httpError");
const inventory_repository_1 = require("../inventory/inventory.repository");
const scm_repository_1 = require("./scm.repository");
const ruleCreateSchema = zod_1.z.object({
    itemId: zod_1.z.coerce.number().int().positive(),
    warehouseId: zod_1.z.coerce.number().int().positive(),
    reorderLevelQty: zod_1.z.coerce.number().nonnegative(),
    reorderTargetQty: zod_1.z.coerce.number().positive(),
});
exports.scmService = {
    async listReorderRules(companyId) {
        return scm_repository_1.scmRepository.listReorderRules(companyId);
    },
    async createReorderRule(companyId, input) {
        const parsed = ruleCreateSchema.parse(input);
        const item = await inventory_repository_1.inventoryRepository.getItem(companyId, parsed.itemId);
        if (!item)
            throw new httpError_1.HttpError(400, "Item not found");
        const warehouses = await inventory_repository_1.inventoryRepository.listWarehouses(companyId);
        if (!warehouses.some((w) => w.id === parsed.warehouseId))
            throw new httpError_1.HttpError(400, "Warehouse not found");
        if (parsed.reorderTargetQty < parsed.reorderLevelQty) {
            throw new httpError_1.HttpError(400, "reorderTargetQty must be >= reorderLevelQty");
        }
        return scm_repository_1.scmRepository.createReorderRule({
            companyId,
            itemId: parsed.itemId,
            warehouseId: parsed.warehouseId,
            reorderLevelQty: parsed.reorderLevelQty,
            reorderTargetQty: parsed.reorderTargetQty,
        });
    },
    async deleteReorderRule(companyId, id) {
        await scm_repository_1.scmRepository.deleteReorderRule(companyId, id);
    },
    async recommendations(companyId) {
        const rules = await scm_repository_1.scmRepository.listReorderRules(companyId);
        const out = [];
        for (const r of rules) {
            const currentStock = await inventory_repository_1.inventoryRepository.getCurrentStock(companyId, r.itemId, r.warehouseId);
            if (currentStock < r.reorderLevelQty) {
                const suggestedQty = Math.max(0, r.reorderTargetQty - currentStock);
                out.push({
                    ruleId: r.id,
                    itemId: r.itemId,
                    itemSku: r.itemSku,
                    itemName: r.itemName,
                    warehouseId: r.warehouseId,
                    warehouseName: r.warehouseName,
                    currentStock,
                    reorderLevelQty: r.reorderLevelQty,
                    suggestedQty,
                });
            }
        }
        return out.sort((a, b) => b.suggestedQty - a.suggestedQty);
    },
};
//# sourceMappingURL=scm.service.js.map