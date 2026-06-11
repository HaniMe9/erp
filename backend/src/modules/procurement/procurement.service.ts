import { z } from "zod";

import { HttpError } from "../../utils/httpError";
import { financeRepository } from "../finance/finance.repository";
import { inventoryRepository } from "../inventory/inventory.repository";
import { procurementRepository } from "./procurement.repository";
import type { PurchaseOrderDto } from "./procurement.types";

const supplierCreateSchema = z.object({
  name: z.string().min(2).max(200),
  email: z.string().email().optional(),
  phone: z.string().max(50).optional(),
});

const poCreateSchema = z.object({
  supplierId: z.coerce.number().int().positive(),
  orderDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  memo: z.string().optional(),
  lines: z
    .array(
      z.object({
        itemId: z.coerce.number().int().positive(),
        qty: z.coerce.number().positive(),
        unitPrice: z.coerce.number().nonnegative(),
      }),
    )
    .min(1),
});

export const procurementService = {
  async listSuppliers(companyId: number) {
    return procurementRepository.listSuppliers(companyId);
  },

  async createSupplier(companyId: number, input: unknown) {
    const parsed = supplierCreateSchema.parse(input);
    return procurementRepository.createSupplier(companyId, {
      name: parsed.name,
      email: parsed.email ?? null,
      phone: parsed.phone ?? null,
    });
  },

  async listPurchaseOrders(companyId: number, input: { limit?: number }): Promise<PurchaseOrderDto[]> {
    return procurementRepository.listPurchaseOrders(companyId, input);
  },

  async createPurchaseOrder(companyId: number, input: unknown): Promise<PurchaseOrderDto> {
    const parsed = poCreateSchema.parse(input);
    const orderDate = parsed.orderDate ?? new Date().toISOString().slice(0, 10);

    // Ensure referenced inventory items exist for this company
    for (const line of parsed.lines) {
      const item = await inventoryRepository.getItem(companyId, line.itemId);
      if (!item) throw new HttpError(400, `Item not found: ${line.itemId}`);
    }

    return procurementRepository.createPurchaseOrder({
      companyId,
      supplierId: parsed.supplierId,
      orderDate,
      memo: parsed.memo ?? null,
      lines: parsed.lines.map((l) => ({ itemId: l.itemId, qty: l.qty, unitPrice: l.unitPrice })),
    });
  },

  async sendOrder(companyId: number, orderId: number) {
    return procurementRepository.updatePurchaseOrderStatus(companyId, orderId, "SENT");
  },

  async receiveOrder(companyId: number, orderId: number): Promise<PurchaseOrderDto> {
    const po = await procurementRepository.getPurchaseOrder(companyId, orderId);
    if (!po) throw new HttpError(404, "Purchase order not found");
    if (po.status !== "SENT") throw new HttpError(400, `Cannot receive order in status ${po.status}`);

    const warehouses = await inventoryRepository.listWarehouses(companyId);
    const warehouseId = warehouses[0]?.id;
    if (!warehouseId) throw new HttpError(400, "No warehouses configured");

    // Receive adds stock for each line
    for (const line of po.lines) {
      await inventoryRepository.createMovements({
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

    return procurementRepository.updatePurchaseOrderStatus(companyId, orderId, "RECEIVED");
  },

  async invoiceOrder(companyId: number, orderId: number): Promise<PurchaseOrderDto> {
    const po = await procurementRepository.getPurchaseOrder(companyId, orderId);
    if (!po) throw new HttpError(404, "Purchase order not found");
    if (po.status !== "RECEIVED") throw new HttpError(400, `Cannot invoice order in status ${po.status}`);

    const accounts = await financeRepository.listChartOfAccounts(companyId);
    const expenseAccount = accounts.find((a) => a.type === "EXPENSE");
    const apAccount = accounts.find((a) => a.type === "LIABILITY");

    if (!expenseAccount) throw new HttpError(400, "Missing EXPENSE account in chart of accounts");
    if (!apAccount) throw new HttpError(400, "Missing LIABILITY account in chart of accounts");

    const totalAmount = Number(po.totalAmount.toFixed(2));

    const repoInput: Parameters<typeof financeRepository.createJournalEntry>[0] = {
      companyId,
      date: po.orderDate,
      lines: [
        { accountId: expenseAccount.id, debit: totalAmount, credit: 0 },
        { accountId: apAccount.id, debit: 0, credit: totalAmount },
      ],
      reference: `PURCHASE_ORDER_${po.id}`,
      memo: `Invoice posted for purchase order #${po.id}`,
    };

    await financeRepository.createJournalEntry(repoInput);

    return procurementRepository.updatePurchaseOrderStatus(companyId, orderId, "INVOICED");
  },
};

