import { z } from "zod";

import { HttpError } from "../../utils/httpError";
import { inventoryRepository } from "./inventory.repository";
import type { InventoryMovementDto, ItemDto, WarehouseDto, StockRow } from "./inventory.types";

const itemCreateSchema = z.object({
  sku: z.string().min(1).max(60),
  name: z.string().min(2).max(200),
  category: z.string().max(100).optional(),
  uomCode: z.string().min(1).max(20).optional(),
  costMethod: z.string().max(30).optional().default("STANDARD"),
});

const itemUpdateSchema = itemCreateSchema.extend({
  id: z.coerce.number().int().positive(),
});

const warehouseCreateSchema = z.object({
  name: z.string().min(2).max(200),
  location: z.string().max(200).optional(),
});

const warehouseUpdateSchema = warehouseCreateSchema.extend({
  id: z.coerce.number().int().positive(),
});

const movementCreateSchema = z
  .object({
    movementType: z.enum(["RECEIPT", "ISSUE", "TRANSFER"]),
    itemId: z.coerce.number().int().positive(),
    qty: z.coerce.number().positive(),
    movementDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    referenceType: z.string().max(50).optional(),
    referenceId: z.coerce.number().int().positive().optional(),
    warehouseId: z.coerce.number().int().positive().optional(),
    fromWarehouseId: z.coerce.number().int().positive().optional(),
    toWarehouseId: z.coerce.number().int().positive().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.movementType === "RECEIPT" || v.movementType === "ISSUE") {
      if (!v.warehouseId) ctx.addIssue({ code: "custom", message: "warehouseId is required", path: ["warehouseId"] });
    }
    if (v.movementType === "TRANSFER") {
      if (!v.fromWarehouseId) ctx.addIssue({ code: "custom", message: "fromWarehouseId is required", path: ["fromWarehouseId"] });
      if (!v.toWarehouseId) ctx.addIssue({ code: "custom", message: "toWarehouseId is required", path: ["toWarehouseId"] });
    }
  });

export const inventoryService = {
  async listItems(companyId: number): Promise<ItemDto[]> {
    return inventoryRepository.listItems(companyId);
  },

  async createItem(companyId: number, input: unknown): Promise<ItemDto> {
    const parsed = itemCreateSchema.parse(input);
    const repoInput: Parameters<typeof inventoryRepository.createItem>[0] = {
      companyId,
      sku: parsed.sku,
      name: parsed.name,
      category: parsed.category ?? null,
      costMethod: parsed.costMethod,
    };
    if (parsed.uomCode) repoInput.uomCode = parsed.uomCode;
    return inventoryRepository.createItem(repoInput);
  },

  async updateItem(companyId: number, id: number, input: unknown): Promise<ItemDto> {
    const parsed = itemUpdateSchema.parse({ id, ...(input as Record<string, unknown>) });
    // Ensure item exists
    const existing = await inventoryRepository.getItem(companyId, parsed.id);
    if (!existing) throw new HttpError(404, "Item not found");
    const repoInput: Parameters<typeof inventoryRepository.updateItem>[0] = {
      companyId,
      id: parsed.id,
      sku: parsed.sku,
      name: parsed.name,
      category: parsed.category ?? null,
      costMethod: parsed.costMethod,
    };
    if (parsed.uomCode) repoInput.uomCode = parsed.uomCode;
    return inventoryRepository.updateItem(repoInput);
  },

  async deleteItem(companyId: number, id: number): Promise<void> {
    const existing = await inventoryRepository.getItem(companyId, id);
    if (!existing) throw new HttpError(404, "Item not found");
    await inventoryRepository.deleteItem(companyId, id);
  },

  async listWarehouses(companyId: number): Promise<WarehouseDto[]> {
    return inventoryRepository.listWarehouses(companyId);
  },

  async createWarehouse(companyId: number, input: unknown): Promise<WarehouseDto> {
    const parsed = warehouseCreateSchema.parse(input);
    return inventoryRepository.createWarehouse({ companyId, name: parsed.name, location: parsed.location ?? null });
  },

  async updateWarehouse(companyId: number, id: number, input: unknown): Promise<WarehouseDto> {
    const parsed = warehouseUpdateSchema.parse({ id, ...(input as Record<string, unknown>) });
    // Ensure exists
    const existing = await inventoryRepository.listWarehouses(companyId);
    if (!existing.some((w) => w.id === parsed.id)) throw new HttpError(404, "Warehouse not found");
    return inventoryRepository.updateWarehouse({ companyId, id: parsed.id, name: parsed.name, location: parsed.location ?? null });
  },

  async deleteWarehouse(companyId: number, id: number): Promise<void> {
    const existing = await inventoryRepository.listWarehouses(companyId);
    if (!existing.some((w) => w.id === id)) throw new HttpError(404, "Warehouse not found");
    await inventoryRepository.deleteWarehouse(companyId, id);
  },

  async stockOverview(companyId: number, itemId: number): Promise<StockRow[]> {
    const item = await inventoryRepository.getItem(companyId, itemId);
    if (!item) throw new HttpError(404, "Item not found");
    return inventoryRepository.stockOverview(companyId, itemId);
  },

  async listMovements(companyId: number, input: { from?: string; to?: string; limit?: number }): Promise<InventoryMovementDto[]> {
    return inventoryRepository.listMovements(companyId, input);
  },

  async createMovement(companyId: number, input: unknown): Promise<InventoryMovementDto[]> {
    const parsed = movementCreateSchema.parse(input);
    const movementDate = parsed.movementDate ?? new Date().toISOString().slice(0, 10);

    const item = await inventoryRepository.getItem(companyId, parsed.itemId);
    if (!item) throw new HttpError(404, "Item not found");

    const referenceType = parsed.referenceType ?? undefined;
    const referenceId = parsed.referenceId;
    const qty = parsed.qty;

    const requiredStockCheck =
      parsed.movementType === "ISSUE" || parsed.movementType === "TRANSFER";

    const fromWarehouseId =
      parsed.movementType === "TRANSFER" ? parsed.fromWarehouseId : parsed.warehouseId;
    const toWarehouseId = parsed.movementType === "TRANSFER" ? parsed.toWarehouseId : undefined;

    if (requiredStockCheck && fromWarehouseId) {
      // Enough stock check for ISSUE and TRANSFER (source side)
      const current = await inventoryRepository.getCurrentStock(companyId, parsed.itemId, fromWarehouseId);
      if (current < qty) throw new HttpError(400, `Insufficient stock. Available=${current}, required=${qty}`);
    }

    if (parsed.movementType === "RECEIPT") {
      const warehouseId = parsed.warehouseId;
      if (!warehouseId) throw new HttpError(400, "warehouseId is required");
      return inventoryRepository.createMovements({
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
      if (!warehouseId) throw new HttpError(400, "warehouseId is required");
      return inventoryRepository.createMovements({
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
    if (!from || !to) throw new HttpError(400, "fromWarehouseId and toWarehouseId are required");
    return inventoryRepository.createMovements({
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

