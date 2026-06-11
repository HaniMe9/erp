import { z } from "zod";

import { HttpError } from "../../utils/httpError";
import { inventoryRepository } from "../inventory/inventory.repository";
import { scmRepository } from "./scm.repository";
import type { ReorderRecommendationDto } from "./scm.types";

const ruleCreateSchema = z.object({
  itemId: z.coerce.number().int().positive(),
  warehouseId: z.coerce.number().int().positive(),
  reorderLevelQty: z.coerce.number().nonnegative(),
  reorderTargetQty: z.coerce.number().positive(),
});

export const scmService = {
  async listReorderRules(companyId: number) {
    return scmRepository.listReorderRules(companyId);
  },

  async createReorderRule(companyId: number, input: unknown) {
    const parsed = ruleCreateSchema.parse(input);

    const item = await inventoryRepository.getItem(companyId, parsed.itemId);
    if (!item) throw new HttpError(400, "Item not found");

    const warehouses = await inventoryRepository.listWarehouses(companyId);
    if (!warehouses.some((w) => w.id === parsed.warehouseId)) throw new HttpError(400, "Warehouse not found");

    if (parsed.reorderTargetQty < parsed.reorderLevelQty) {
      throw new HttpError(400, "reorderTargetQty must be >= reorderLevelQty");
    }

    return scmRepository.createReorderRule({
      companyId,
      itemId: parsed.itemId,
      warehouseId: parsed.warehouseId,
      reorderLevelQty: parsed.reorderLevelQty,
      reorderTargetQty: parsed.reorderTargetQty,
    });
  },

  async deleteReorderRule(companyId: number, id: number) {
    await scmRepository.deleteReorderRule(companyId, id);
  },

  async recommendations(companyId: number): Promise<ReorderRecommendationDto[]> {
    const rules = await scmRepository.listReorderRules(companyId);
    const out: ReorderRecommendationDto[] = [];
    for (const r of rules) {
      const currentStock = await inventoryRepository.getCurrentStock(companyId, r.itemId, r.warehouseId);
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

