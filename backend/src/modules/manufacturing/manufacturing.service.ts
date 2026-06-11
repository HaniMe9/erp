import { z } from "zod";

import { HttpError } from "../../utils/httpError";
import { inventoryRepository } from "../inventory/inventory.repository";
import { manufacturingRepository } from "./manufacturing.repository";
import type { BomStatus, WorkOrderDto } from "./manufacturing.types";

const bomCreateSchema = z.object({
  finishedItemId: z.coerce.number().int().positive(),
  name: z.string().min(2).max(200),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional().default("ACTIVE"),
  lines: z
    .array(
      z.object({
        componentItemId: z.coerce.number().int().positive(),
        qtyPer: z.coerce.number().positive(),
      }),
    )
    .min(1),
});

const workOrderCreateSchema = z.object({
  finishedItemId: z.coerce.number().int().positive(),
  qtyPlanned: z.coerce.number().positive(),
  orderDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  memo: z.string().optional(),
});

export const manufacturingService = {
  async listBoms(companyId: number) {
    return manufacturingRepository.listBoms(companyId);
  },

  async createBom(companyId: number, input: unknown) {
    const parsed = bomCreateSchema.parse(input);
    const lines = parsed.lines.map((l, idx) => ({
      componentItemId: l.componentItemId,
      qtyPer: l.qtyPer,
      sortOrder: idx,
    }));
    // ensure items exist
    const finished = await inventoryRepository.getItem(companyId, parsed.finishedItemId);
    if (!finished) throw new HttpError(400, "Finished item not found");
    for (const line of parsed.lines) {
      const c = await inventoryRepository.getItem(companyId, line.componentItemId);
      if (!c) throw new HttpError(400, `Component item not found: ${line.componentItemId}`);
    }

    return manufacturingRepository.createOrReplaceBom({
      companyId,
      finishedItemId: parsed.finishedItemId,
      name: parsed.name,
      status: parsed.status as BomStatus,
      lines,
    });
  },

  async listWorkOrders(companyId: number, input: { limit?: number }) {
    return manufacturingRepository.listWorkOrders(companyId, input);
  },

  async createWorkOrder(companyId: number, input: unknown): Promise<WorkOrderDto> {
    const parsed = workOrderCreateSchema.parse(input);
    const orderDate = parsed.orderDate ?? new Date().toISOString().slice(0, 10);

    // Ensure BOM exists for finished item
    const bom = await manufacturingRepository.getBomByFinishedItem(companyId, parsed.finishedItemId);
    if (!bom) throw new HttpError(400, "No BOM found for finished item");

    return manufacturingRepository.createWorkOrder({
      companyId,
      finishedItemId: parsed.finishedItemId,
      qtyPlanned: parsed.qtyPlanned,
      orderDate,
      memo: parsed.memo ?? null,
    });
  },

  async startWorkOrder(companyId: number, orderId: number) {
    const wo = await manufacturingRepository.getWorkOrder(companyId, orderId);
    if (!wo) throw new HttpError(404, "Work order not found");
    if (wo.status !== "PLANNED") throw new HttpError(400, `Cannot start in status ${wo.status}`);
    return manufacturingRepository.setWorkOrderStatus(companyId, orderId, "IN_PROGRESS");
  },

  async completeWorkOrder(companyId: number, orderId: number): Promise<WorkOrderDto> {
    const wo = await manufacturingRepository.getWorkOrder(companyId, orderId);
    if (!wo) throw new HttpError(404, "Work order not found");
    if (wo.status !== "IN_PROGRESS") throw new HttpError(400, `Cannot complete in status ${wo.status}`);

    const bom = await manufacturingRepository.getBomByFinishedItem(companyId, wo.finishedItemId);
    if (!bom) throw new HttpError(400, "BOM missing for finished item");
    if (bom.lines.length === 0) throw new HttpError(400, "BOM has no lines");

    const warehouses = await inventoryRepository.listWarehouses(companyId);
    const warehouseId = warehouses[0]?.id;
    if (!warehouseId) throw new HttpError(400, "No warehouses configured");

    // Compute required component quantities
    const neededByComponent = new Map<number, number>();
    for (const line of bom.lines) {
      neededByComponent.set(
        line.componentItemId,
        (neededByComponent.get(line.componentItemId) ?? 0) + line.qtyPer * wo.qtyPlanned,
      );
    }

    // Validate stock availability (MVP uses single warehouse)
    for (const [componentId, requiredQty] of neededByComponent.entries()) {
      const available = await inventoryRepository.getCurrentStock(companyId, componentId, warehouseId);
      if (available < requiredQty) {
        throw new HttpError(
          400,
          `Insufficient stock for component ${componentId}. Available=${available}, required=${requiredQty}`,
        );
      }
    }

    // Consume components
    for (const [componentId, requiredQty] of neededByComponent.entries()) {
      await inventoryRepository.createMovements({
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
    await inventoryRepository.createMovements({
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
    return manufacturingRepository.setWorkOrderStatus(companyId, orderId, "COMPLETED", wo.qtyPlanned);
  },
};

