import { pool } from "../../db/pool";

import type { CustomerDto, LeadDto, LeadStatus, SalesOrderDto, SalesOrderLineDto, SalesOrderStatus } from "./sales.types";

export const salesRepository = {
  async listLeads(companyId: number): Promise<LeadDto[]> {
    const [rows] = await pool.execute(
      "SELECT id, company_id, name, email, phone, status, source FROM leads WHERE company_id = ? ORDER BY id DESC",
      [companyId],
    );
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      name: r.name as string,
      email: r.email as string | null,
      phone: r.phone as string | null,
      status: r.status as LeadStatus,
      source: r.source as string | null,
    }));
  },

  async getLead(companyId: number, id: number): Promise<LeadDto | null> {
    const [rows] = await pool.execute(
      "SELECT id, company_id, name, email, phone, status, source FROM leads WHERE company_id = ? AND id = ? LIMIT 1",
      [companyId, id],
    );
    const r = (rows as any[])[0];
    if (!r) return null;
    return {
      id: r.id,
      companyId: r.company_id,
      name: r.name,
      email: r.email,
      phone: r.phone,
      status: r.status as LeadStatus,
      source: r.source,
    };
  },

  async createLead(companyId: number, input: { name: string; email?: string | null; phone?: string | null; source?: string | null }): Promise<LeadDto> {
    const [result] = await pool.execute(
      "INSERT INTO leads (company_id, name, email, phone, source) VALUES (?, ?, ?, ?, ?)",
      [companyId, input.name, input.email ?? null, input.phone ?? null, input.source ?? null],
    );
    const id = (result as any).insertId as number;
    const lead = await this.getLead(companyId, id);
    if (!lead) throw new Error("Lead not found after create");
    return lead;
  },

  async convertLeadToCustomer(companyId: number, leadId: number): Promise<{ lead: LeadDto; customer: CustomerDto }> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [leadRows] = await conn.execute(
        "SELECT id, company_id, name, email, phone, status, source FROM leads WHERE company_id = ? AND id = ? LIMIT 1 FOR UPDATE",
        [companyId, leadId],
      );
      const lead = (leadRows as any[])[0];
      if (!lead) throw new Error("Lead not found");
      if (lead.status === "CONVERTED") throw new Error("Lead already converted");

      const [custResult] = await conn.execute(
        "INSERT INTO customers (company_id, name, email, phone) VALUES (?, ?, ?, ?)",
        [companyId, lead.name, lead.email ?? null, lead.phone ?? null],
      );
      const customerId = (custResult as any).insertId as number;

      await conn.execute("UPDATE leads SET status = 'CONVERTED' WHERE company_id = ? AND id = ?", [companyId, leadId]);

      await conn.commit();

      const customerRows = await pool.execute(
        "SELECT id, company_id, name, email, phone FROM customers WHERE company_id = ? AND id = ? LIMIT 1",
        [companyId, customerId],
      );
      const c = (customerRows[0] as any[])[0];
      const customer: CustomerDto = {
        id: c.id as number,
        companyId: c.company_id as number,
        name: c.name as string,
        email: c.email as string | null,
        phone: c.phone as string | null,
      };

      const updatedLead = await this.getLead(companyId, leadId);
      if (!updatedLead) throw new Error("Lead missing after update");

      return { lead: updatedLead, customer };
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },

  async listCustomers(companyId: number): Promise<CustomerDto[]> {
    const [rows] = await pool.execute(
      "SELECT id, company_id, name, email, phone FROM customers WHERE company_id = ? ORDER BY id DESC",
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

  async getCustomer(companyId: number, id: number): Promise<CustomerDto | null> {
    const [rows] = await pool.execute(
      "SELECT id, company_id, name, email, phone FROM customers WHERE company_id = ? AND id = ? LIMIT 1",
      [companyId, id],
    );
    const r = (rows as any[])[0];
    if (!r) return null;
    return { id: r.id, companyId: r.company_id, name: r.name, email: r.email, phone: r.phone };
  },

  async getSalesOrder(companyId: number, orderId: number): Promise<SalesOrderDto | null> {
    const [rows] = await pool.execute(
      `SELECT so.id, so.company_id, so.customer_id, so.status, so.total_amount, so.order_date, so.memo, c.name as customer_name
       FROM sales_orders so
       JOIN customers c ON c.id = so.customer_id
       WHERE so.company_id = ? AND so.id = ? LIMIT 1`,
      [companyId, orderId],
    );
    const header = (rows as any[])[0];
    if (!header) return null;

    const [lineRows] = await pool.execute(
      `SELECT sol.id, sol.order_id, sol.item_id, i.sku as item_sku, sol.qty, sol.price, sol.line_total
       FROM sales_order_lines sol
       JOIN items i ON i.id = sol.item_id
       WHERE sol.order_id = ?
       ORDER BY sol.id ASC`,
      [orderId],
    );

    const lines = (lineRows as any[]).map((r) => ({
      id: r.id as number,
      orderId: r.order_id as number,
      itemId: r.item_id as number,
      itemSku: r.item_sku as string,
      qty: Number(r.qty),
      price: Number(r.price),
      lineTotal: Number(r.line_total),
    }));

    return {
      id: header.id as number,
      companyId: header.company_id as number,
      customerId: header.customer_id as number,
      customerName: header.customer_name as string,
      status: header.status as SalesOrderStatus,
      totalAmount: Number(header.total_amount),
      orderDate: (header.order_date as Date).toISOString().slice(0, 10),
      memo: header.memo as string | null,
      lines,
    };
  },

  async listSalesOrders(companyId: number, input: { limit?: number }): Promise<SalesOrderDto[]> {
    const limit = input.limit ?? 50;
    const [rows] = await pool.execute(
      `SELECT so.id, so.company_id, so.customer_id, so.status, so.total_amount, so.order_date, so.memo, c.name as customer_name
       FROM sales_orders so
       JOIN customers c ON c.id = so.customer_id
       WHERE so.company_id = ?
       ORDER BY so.id DESC
       LIMIT ?`,
      [companyId, limit],
    );

    const orders = (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      customerId: r.customer_id as number,
      customerName: r.customer_name as string,
      status: r.status as SalesOrderStatus,
      totalAmount: Number(r.total_amount),
      orderDate: (r.order_date as Date).toISOString().slice(0, 10),
      memo: r.memo as string | null,
      lines: [] as SalesOrderLineDto[],
    }));

    const ids = orders.map((o) => o.id);
    if (ids.length === 0) return orders;
    const placeholders = ids.map(() => "?").join(",");

    const [lineRows] = await pool.execute(
      `SELECT sol.id, sol.order_id, sol.item_id, i.sku as item_sku, sol.qty, sol.price, sol.line_total
       FROM sales_order_lines sol
       JOIN items i ON i.id = sol.item_id
       WHERE sol.order_id IN (${placeholders})
       ORDER BY sol.id ASC`,
      ids,
    );

    const linesByOrder = new Map<number, SalesOrderLineDto[]>();
    for (const r of lineRows as any[]) {
      const line: SalesOrderLineDto = {
        id: r.id as number,
        orderId: r.order_id as number,
        itemId: r.item_id as number,
        itemSku: r.item_sku as string,
        qty: Number(r.qty),
        price: Number(r.price),
        lineTotal: Number(r.line_total),
      };
      const arr = linesByOrder.get(r.order_id as number) ?? [];
      arr.push(line);
      linesByOrder.set(r.order_id as number, arr);
    }
    return orders.map((o) => ({ ...o, lines: linesByOrder.get(o.id) ?? [] }));
  },

  async createSalesOrder(input: {
    companyId: number;
    customerId: number;
    orderDate: string;
    memo?: string | null;
    lines: { itemId: number; qty: number; price: number }[];
  }): Promise<SalesOrderDto> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const totalAmount = input.lines.reduce((sum, l) => sum + l.qty * l.price, 0);
      const [orderResult] = await conn.execute(
        "INSERT INTO sales_orders (company_id, customer_id, status, total_amount, order_date, memo) VALUES (?, ?, 'DRAFT', ?, ?, ?)",
        [input.companyId, input.customerId, totalAmount, input.orderDate, input.memo ?? null],
      );
      const orderId = (orderResult as any).insertId as number;

      for (const line of input.lines) {
        const lineTotal = line.qty * line.price;
        await conn.execute(
          "INSERT INTO sales_order_lines (order_id, item_id, qty, price, line_total) VALUES (?, ?, ?, ?, ?)",
          [orderId, line.itemId, line.qty, line.price, lineTotal],
        );
      }

      await conn.commit();
      const created = await this.getSalesOrder(input.companyId, orderId);
      if (!created) throw new Error("Sales order not found after create");
      return created;
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },

  async updateSalesOrderStatus(companyId: number, orderId: number, nextStatus: SalesOrderStatus): Promise<SalesOrderDto> {
    const order = await this.getSalesOrder(companyId, orderId);
    if (!order) throw new Error("Sales order not found");

    const allowed: Record<SalesOrderStatus, SalesOrderStatus[]> = {
      DRAFT: ["CONFIRMED"],
      CONFIRMED: ["FULFILLED"],
      FULFILLED: ["INVOICED"],
      INVOICED: [],
    };
    if (!allowed[order.status].includes(nextStatus)) {
      throw new Error(`Invalid status transition: ${order.status} -> ${nextStatus}`);
    }

    await pool.execute(
      "UPDATE sales_orders SET status = ? WHERE company_id = ? AND id = ?",
      [nextStatus, companyId, orderId],
    );
    const updated = await this.getSalesOrder(companyId, orderId);
    if (!updated) throw new Error("Sales order not found after status update");
    return updated;
  },
};

