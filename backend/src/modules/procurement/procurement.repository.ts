import { pool } from "../../db/pool";

import type { PurchaseOrderDto, PurchaseOrderLineDto, PurchaseOrderStatus, SupplierDto } from "./procurement.types";

export const procurementRepository = {
  async listSuppliers(companyId: number): Promise<SupplierDto[]> {
    const [rows] = await pool.execute(
      "SELECT id, company_id, name, email, phone FROM suppliers WHERE company_id = ? ORDER BY id DESC",
      [companyId],
    );
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      name: r.name as string,
      email: r.email as string | null,
      phone: r.phone as string | null,
    }));
  },

  async createSupplier(companyId: number, input: { name: string; email?: string | null; phone?: string | null }): Promise<SupplierDto> {
    const [result] = await pool.execute(
      "INSERT INTO suppliers (company_id, name, email, phone) VALUES (?, ?, ?, ?)",
      [companyId, input.name, input.email ?? null, input.phone ?? null],
    );
    const id = (result as any).insertId as number;
    const suppliers = await this.listSuppliers(companyId);
    const created = suppliers.find((s) => s.id === id);
    if (!created) throw new Error("Supplier not found after create");
    return created;
  },

  async getSupplier(companyId: number, supplierId: number): Promise<SupplierDto | null> {
    const [rows] = await pool.execute(
      "SELECT id, company_id, name, email, phone FROM suppliers WHERE company_id = ? AND id = ? LIMIT 1",
      [companyId, supplierId],
    );
    const r = (rows as any[])[0];
    if (!r) return null;
    return { id: r.id, companyId: r.company_id, name: r.name, email: r.email, phone: r.phone };
  },

  async updateSupplier(companyId: number, supplierId: number, input: { name: string; email?: string | null; phone?: string | null }): Promise<void> {
    await pool.execute("UPDATE suppliers SET name = ?, email = ?, phone = ? WHERE company_id = ? AND id = ?", [
      input.name,
      input.email ?? null,
      input.phone ?? null,
      companyId,
      supplierId,
    ]);
  },

  async deleteSupplier(companyId: number, supplierId: number): Promise<void> {
    await pool.execute("DELETE FROM suppliers WHERE company_id = ? AND id = ?", [companyId, supplierId]);
  },

  async listPurchaseOrders(companyId: number, input: { limit?: number }): Promise<PurchaseOrderDto[]> {
    const limit = input.limit ?? 50;
    const [rows] = await pool.execute(
      `SELECT po.id, po.company_id, po.supplier_id, po.status, po.total_amount, po.order_date, po.memo, s.name as supplier_name
       FROM purchase_orders po
       JOIN suppliers s ON s.id = po.supplier_id
       WHERE po.company_id = ?
       ORDER BY po.id DESC
       LIMIT ?`,
      [companyId, limit],
    );
    const orders: PurchaseOrderDto[] = (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      supplierId: r.supplier_id as number,
      supplierName: r.supplier_name as string,
      status: r.status as PurchaseOrderStatus,
      totalAmount: Number(r.total_amount),
      orderDate: (r.order_date as Date).toISOString().slice(0, 10),
      memo: r.memo as string | null,
      lines: [],
    }));

    const ids = orders.map((o) => o.id);
    if (ids.length === 0) return orders;
    const placeholders = ids.map(() => "?").join(",");
    const [lineRows] = await pool.execute(
      `SELECT pol.id, pol.order_id, pol.item_id, i.sku as item_sku, pol.qty, pol.unit_price, pol.line_total
       FROM purchase_order_lines pol
       JOIN items i ON i.id = pol.item_id
       WHERE pol.order_id IN (${placeholders})
       ORDER BY pol.id ASC`,
      ids,
    );

    const linesByOrder = new Map<number, PurchaseOrderLineDto[]>();
    for (const r of lineRows as any[]) {
      const line: PurchaseOrderLineDto = {
        id: r.id as number,
        orderId: r.order_id as number,
        itemId: r.item_id as number,
        itemSku: r.item_sku as string,
        qty: Number(r.qty),
        unitPrice: Number(r.unit_price),
        lineTotal: Number(r.line_total),
      };
      const arr = linesByOrder.get(r.order_id as number) ?? [];
      arr.push(line);
      linesByOrder.set(r.order_id as number, arr);
    }

    return orders.map((o) => ({ ...o, lines: linesByOrder.get(o.id) ?? [] }));
  },

  async getPurchaseOrder(companyId: number, orderId: number): Promise<PurchaseOrderDto | null> {
    const [rows] = await pool.execute(
      `SELECT po.id, po.company_id, po.supplier_id, po.status, po.total_amount, po.order_date, po.memo, s.name as supplier_name
       FROM purchase_orders po
       JOIN suppliers s ON s.id = po.supplier_id
       WHERE po.company_id = ? AND po.id = ? LIMIT 1`,
      [companyId, orderId],
    );
    const header = (rows as any[])[0];
    if (!header) return null;

    const [lineRows] = await pool.execute(
      `SELECT pol.id, pol.order_id, pol.item_id, i.sku as item_sku, pol.qty, pol.unit_price, pol.line_total
       FROM purchase_order_lines pol
       JOIN items i ON i.id = pol.item_id
       WHERE pol.order_id = ?
       ORDER BY pol.id ASC`,
      [orderId],
    );

    const lines: PurchaseOrderLineDto[] = (lineRows as any[]).map((r) => ({
      id: r.id as number,
      orderId: r.order_id as number,
      itemId: r.item_id as number,
      itemSku: r.item_sku as string,
      qty: Number(r.qty),
      unitPrice: Number(r.unit_price),
      lineTotal: Number(r.line_total),
    }));

    return {
      id: header.id as number,
      companyId: header.company_id as number,
      supplierId: header.supplier_id as number,
      supplierName: header.supplier_name as string,
      status: header.status as PurchaseOrderStatus,
      totalAmount: Number(header.total_amount),
      orderDate: (header.order_date as Date).toISOString().slice(0, 10),
      memo: header.memo as string | null,
      lines,
    };
  },

  async createPurchaseOrder(input: {
    companyId: number;
    supplierId: number;
    orderDate: string;
    memo?: string | null;
    lines: { itemId: number; qty: number; unitPrice: number }[];
  }): Promise<PurchaseOrderDto> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const totalAmount = input.lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0);
      const [orderResult] = await conn.execute(
        "INSERT INTO purchase_orders (company_id, supplier_id, status, total_amount, order_date, memo) VALUES (?, ?, 'DRAFT', ?, ?, ?)",
        [input.companyId, input.supplierId, totalAmount, input.orderDate, input.memo ?? null],
      );
      const orderId = (orderResult as any).insertId as number;

      for (const line of input.lines) {
        const lineTotal = line.qty * line.unitPrice;
        await conn.execute(
          "INSERT INTO purchase_order_lines (order_id, item_id, qty, unit_price, line_total) VALUES (?, ?, ?, ?, ?)",
          [orderId, line.itemId, line.qty, line.unitPrice, lineTotal],
        );
      }

      await conn.commit();
      const created = await this.getPurchaseOrder(input.companyId, orderId);
      if (!created) throw new Error("PO not found after create");
      return created;
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },

  async updatePurchaseOrderStatus(companyId: number, orderId: number, nextStatus: PurchaseOrderStatus): Promise<PurchaseOrderDto> {
    const order = await this.getPurchaseOrder(companyId, orderId);
    if (!order) throw new Error("Purchase order not found");

    const allowed: Record<PurchaseOrderStatus, PurchaseOrderStatus[]> = {
      DRAFT: ["SENT"],
      SENT: ["RECEIVED", "INVOICED"],
      RECEIVED: ["INVOICED"],
      INVOICED: [],
    };

    if (!allowed[order.status].includes(nextStatus)) {
      throw new Error(`Invalid status transition: ${order.status} -> ${nextStatus}`);
    }

    await pool.execute(
      "UPDATE purchase_orders SET status = ? WHERE company_id = ? AND id = ?",
      [nextStatus, companyId, orderId],
    );

    const updated = await this.getPurchaseOrder(companyId, orderId);
    if (!updated) throw new Error("Purchase order not found after status update");
    return updated;
  },
};

