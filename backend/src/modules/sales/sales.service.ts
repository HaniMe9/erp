import { z } from "zod";

import { HttpError } from "../../utils/httpError";
import { inventoryRepository } from "../inventory/inventory.repository";
import { financeRepository } from "../finance/finance.repository";
import { salesRepository } from "./sales.repository";
import type { CustomerDto, LeadDto, SalesOrderDto } from "./sales.types";

const leadCreateSchema = z.object({
  name: z.string().min(2).max(200),
  email: z.string().email().optional(),
  phone: z.string().max(50).optional(),
  source: z.string().max(50).optional(),
});

const salesOrderCreateSchema = z.object({
  customerId: z.coerce.number().int().positive(),
  orderDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  memo: z.string().optional(),
  lines: z
    .array(
      z.object({
        itemId: z.coerce.number().int().positive(),
        qty: z.coerce.number().positive(),
        price: z.coerce.number().nonnegative(),
      }),
    )
    .min(1),
});

export const salesService = {
  async listLeads(companyId: number): Promise<LeadDto[]> {
    return salesRepository.listLeads(companyId);
  },

  async createLead(companyId: number, input: unknown): Promise<LeadDto> {
    const parsed = leadCreateSchema.parse(input);
    return salesRepository.createLead(companyId, {
      name: parsed.name,
      email: parsed.email ?? null,
      phone: parsed.phone ?? null,
      source: parsed.source ?? null,
    });
  },

  async convertLead(companyId: number, leadId: number): Promise<{ lead: LeadDto; customer: CustomerDto }> {
    try {
      const lead = await salesRepository.getLead(companyId, leadId);
      if (!lead) throw new HttpError(404, "Lead not found");
      return salesRepository.convertLeadToCustomer(companyId, leadId);
    } catch (e) {
      if (e instanceof HttpError) throw e;
      throw new HttpError(400, e instanceof Error ? e.message : "Conversion failed");
    }
  },

  async listCustomers(companyId: number): Promise<CustomerDto[]> {
    return salesRepository.listCustomers(companyId);
  },

  async createSalesOrder(companyId: number, input: unknown): Promise<SalesOrderDto> {
    const parsed = salesOrderCreateSchema.parse(input);
    const orderDate = parsed.orderDate ?? new Date().toISOString().slice(0, 10);

    // Basic existence checks for itemIds (inventory items exist for the company)
    for (const line of parsed.lines) {
      // inventoryRepository.getItem verifies company
      const item = await inventoryRepository.getItem(companyId, line.itemId);
      if (!item) throw new HttpError(400, `Item not found: ${line.itemId}`);
    }

    return salesRepository.createSalesOrder({
      companyId,
      customerId: parsed.customerId,
      orderDate,
      memo: parsed.memo ?? null,
      lines: parsed.lines.map((l) => ({ itemId: l.itemId, qty: l.qty, price: l.price })),
    });
  },

  async listSalesOrders(companyId: number, input: { limit?: number }): Promise<SalesOrderDto[]> {
    return salesRepository.listSalesOrders(companyId, input);
  },

  async confirmOrder(companyId: number, orderId: number): Promise<SalesOrderDto> {
    const order = await salesRepository.getSalesOrder(companyId, orderId);
    if (!order) throw new HttpError(404, "Sales order not found");
    if (order.status !== "DRAFT") throw new HttpError(400, `Cannot confirm order in status ${order.status}`);

    const warehouses = await inventoryRepository.listWarehouses(companyId);
    if (warehouses.length === 0) throw new HttpError(400, "No warehouses configured");
    const warehouseId = warehouses[0]?.id;
    if (!warehouseId) throw new HttpError(400, "No warehouses configured");

    // Aggregate qty per item to validate availability once per item
    const neededByItem = new Map<number, number>();
    for (const line of order.lines) {
      neededByItem.set(line.itemId, (neededByItem.get(line.itemId) ?? 0) + line.qty);
    }

    for (const [itemId, neededQty] of neededByItem.entries()) {
      const available = await inventoryRepository.getCurrentStock(companyId, itemId, warehouseId);
      if (available < neededQty) {
        throw new HttpError(
          400,
          `Insufficient stock for item ${itemId}. Available=${available}, required=${neededQty}`,
        );
      }
    }

    return salesRepository.updateSalesOrderStatus(companyId, orderId, "CONFIRMED");
  },

  async fulfillOrder(companyId: number, orderId: number): Promise<SalesOrderDto> {
    const order = await salesRepository.getSalesOrder(companyId, orderId);
    if (!order) throw new HttpError(404, "Sales order not found");
    if (order.status !== "CONFIRMED") throw new HttpError(400, `Cannot fulfill order in status ${order.status}`);

    const warehouses = await inventoryRepository.listWarehouses(companyId);
    if (warehouses.length === 0) throw new HttpError(400, "No warehouses configured");
    const warehouseId = warehouses[0]?.id;
    if (!warehouseId) throw new HttpError(400, "No warehouses configured");

    // Issue stock for each line (negative qty movements handled inside repository)
    for (const line of order.lines) {
      const available = await inventoryRepository.getCurrentStock(companyId, line.itemId, warehouseId);
      if (available < line.qty) {
        throw new HttpError(400, `Insufficient stock to fulfill item ${line.itemId}`);
      }
      await inventoryRepository.createMovements({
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

    return salesRepository.updateSalesOrderStatus(companyId, orderId, "FULFILLED");
  },

  async invoiceOrder(companyId: number, orderId: number): Promise<SalesOrderDto> {
    const order = await salesRepository.getSalesOrder(companyId, orderId);
    if (!order) throw new HttpError(404, "Sales order not found");
    if (order.status !== "FULFILLED") throw new HttpError(400, `Cannot invoice order in status ${order.status}`);

    // MVP account mapping:
    // - First ASSET account is used as AR
    // - First REVENUE account is used as Revenue
    const accounts = await financeRepository.listChartOfAccounts(companyId);
    const arAccount = accounts.find((a) => a.type === "ASSET");
    const revenueAccount = accounts.find((a) => a.type === "REVENUE");
    if (!arAccount) throw new HttpError(400, "Missing ASSET account (AR) in chart of accounts");
    if (!revenueAccount) throw new HttpError(400, "Missing REVENUE account in chart of accounts");

    const totalAmount = Number(order.totalAmount.toFixed(2));

    const repoInput: Parameters<typeof financeRepository.createJournalEntry>[0] = {
      companyId,
      date: order.orderDate,
      lines: [
        { accountId: arAccount.id, debit: totalAmount, credit: 0 },
        { accountId: revenueAccount.id, debit: 0, credit: totalAmount },
      ],
      reference: `SALES_ORDER_${order.id}`,
      memo: `Invoice posted for sales order #${order.id}`,
    };

    await financeRepository.createJournalEntry(repoInput);

    return salesRepository.updateSalesOrderStatus(companyId, orderId, "INVOICED");
  },
};

