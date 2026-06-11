import { pool } from "../../db/pool";

import type { BomDto, BomLineDto, BomStatus, WorkOrderDto, WorkOrderStatus } from "./manufacturing.types";

export const manufacturingRepository = {
  async listBoms(companyId: number): Promise<BomDto[]> {
    const [rows] = await pool.execute(
      `SELECT b.id, b.company_id, b.finished_item_id, b.name, b.status,
              fi.sku as finished_sku, fi.name as finished_name
       FROM boms b
       JOIN items fi ON fi.id = b.finished_item_id
       WHERE b.company_id = ?
       ORDER BY b.id DESC`,
      [companyId],
    );

    const boms: BomDto[] = (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      finishedItemId: r.finished_item_id as number,
      finishedSku: r.finished_sku as string,
      finishedName: r.finished_name as string,
      name: r.name as string,
      status: r.status as BomStatus,
      lines: [],
    }));

    const ids = boms.map((b) => b.id);
    if (ids.length === 0) return boms;
    const placeholders = ids.map(() => "?").join(",");

    const [lineRows] = await pool.execute(
      `SELECT bl.id, bl.bom_id, bl.component_item_id, bl.qty_per, bl.sort_order,
              ci.sku as component_sku, ci.name as component_name
       FROM bom_lines bl
       JOIN items ci ON ci.id = bl.component_item_id
       WHERE bl.bom_id IN (${placeholders})
       ORDER BY bl.bom_id ASC, bl.sort_order ASC`,
      ids,
    );

    const linesByBom = new Map<number, BomLineDto[]>();
    for (const r of lineRows as any[]) {
      const line: BomLineDto = {
        id: r.id as number,
        bomId: r.bom_id as number,
        componentItemId: r.component_item_id as number,
        componentSku: r.component_sku as string,
        componentName: r.component_name as string,
        qtyPer: Number(r.qty_per),
        sortOrder: Number(r.sort_order),
      };
      const arr = linesByBom.get(r.bom_id as number) ?? [];
      arr.push(line);
      linesByBom.set(r.bom_id as number, arr);
    }

    return boms.map((b) => ({ ...b, lines: linesByBom.get(b.id) ?? [] }));
  },

  async getBomByFinishedItem(companyId: number, finishedItemId: number): Promise<BomDto | null> {
    const [rows] = await pool.execute(
      `SELECT b.id, b.company_id, b.finished_item_id, b.name, b.status,
              fi.sku as finished_sku, fi.name as finished_name
       FROM boms b
       JOIN items fi ON fi.id = b.finished_item_id
       WHERE b.company_id = ? AND b.finished_item_id = ?
       LIMIT 1`,
      [companyId, finishedItemId],
    );
    const header = (rows as any[])[0];
    if (!header) return null;

    const [lineRows] = await pool.execute(
      `SELECT bl.id, bl.bom_id, bl.component_item_id, bl.qty_per, bl.sort_order,
              ci.sku as component_sku, ci.name as component_name
       FROM bom_lines bl
       JOIN items ci ON ci.id = bl.component_item_id
       WHERE bl.bom_id = ?
       ORDER BY bl.sort_order ASC`,
      [header.id],
    );

    const lines: BomLineDto[] = (lineRows as any[]).map((r) => ({
      id: r.id as number,
      bomId: r.bom_id as number,
      componentItemId: r.component_item_id as number,
      componentSku: r.component_sku as string,
      componentName: r.component_name as string,
      qtyPer: Number(r.qty_per),
      sortOrder: Number(r.sort_order),
    }));

    return {
      id: header.id as number,
      companyId: header.company_id as number,
      finishedItemId: header.finished_item_id as number,
      finishedSku: header.finished_sku as string,
      finishedName: header.finished_name as string,
      name: header.name as string,
      status: header.status as BomStatus,
      lines,
    };
  },

  async createOrReplaceBom(input: {
    companyId: number;
    finishedItemId: number;
    name: string;
    status: BomStatus;
    lines: { componentItemId: number; qtyPer: number; sortOrder: number }[];
  }): Promise<BomDto> {
    // MVP: replace by deleting existing bom and lines, then inserting
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [existingRows] = await conn.execute(
        "SELECT id FROM boms WHERE company_id = ? AND finished_item_id = ? LIMIT 1",
        [input.companyId, input.finishedItemId],
      );
      const existing = (existingRows as any[])[0];
      if (existing) {
        await conn.execute("DELETE FROM boms WHERE id = ?", [existing.id]);
      }

      const [result] = await conn.execute(
        "INSERT INTO boms (company_id, finished_item_id, name, status) VALUES (?, ?, ?, ?)",
        [input.companyId, input.finishedItemId, input.name, input.status],
      );
      const bomId = (result as any).insertId as number;

      for (const line of input.lines) {
        await conn.execute(
          "INSERT INTO bom_lines (bom_id, component_item_id, qty_per, sort_order) VALUES (?, ?, ?, ?)",
          [bomId, line.componentItemId, line.qtyPer, line.sortOrder],
        );
      }

      await conn.commit();
      const bom = await this.getBomByFinishedItem(input.companyId, input.finishedItemId);
      if (!bom) throw new Error("Bom not found after create");
      return bom;
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },

  async listWorkOrders(companyId: number, input: { limit?: number }): Promise<WorkOrderDto[]> {
    const limit = input.limit ?? 50;
    const [rows] = await pool.execute(
      `SELECT wo.id, wo.company_id, wo.finished_item_id, wo.status, wo.qty_planned, wo.qty_completed, wo.order_date, wo.memo,
              fi.sku as finished_sku, fi.name as finished_name
       FROM work_orders wo
       JOIN items fi ON fi.id = wo.finished_item_id
       WHERE wo.company_id = ?
       ORDER BY wo.id DESC
       LIMIT ?`,
      [companyId, limit],
    );
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      finishedItemId: r.finished_item_id as number,
      finishedSku: r.finished_sku as string,
      finishedName: r.finished_name as string,
      status: r.status as WorkOrderStatus,
      qtyPlanned: Number(r.qty_planned),
      qtyCompleted: r.qty_completed ? Number(r.qty_completed) : null,
      orderDate: (r.order_date as Date).toISOString().slice(0, 10),
      memo: r.memo as string | null,
    }));
  },

  async getWorkOrder(companyId: number, orderId: number): Promise<WorkOrderDto | null> {
    const [rows] = await pool.execute(
      `SELECT wo.id, wo.company_id, wo.finished_item_id, wo.status, wo.qty_planned, wo.qty_completed, wo.order_date, wo.memo,
              fi.sku as finished_sku, fi.name as finished_name
       FROM work_orders wo
       JOIN items fi ON fi.id = wo.finished_item_id
       WHERE wo.company_id = ? AND wo.id = ?
       LIMIT 1`,
      [companyId, orderId],
    );
    const r = (rows as any[])[0];
    if (!r) return null;
    return {
      id: r.id as number,
      companyId: r.company_id as number,
      finishedItemId: r.finished_item_id as number,
      finishedSku: r.finished_sku as string,
      finishedName: r.finished_name as string,
      status: r.status as WorkOrderStatus,
      qtyPlanned: Number(r.qty_planned),
      qtyCompleted: r.qty_completed ? Number(r.qty_completed) : null,
      orderDate: (r.order_date as Date).toISOString().slice(0, 10),
      memo: r.memo as string | null,
    };
  },

  async createWorkOrder(input: { companyId: number; finishedItemId: number; qtyPlanned: number; orderDate: string; memo?: string | null }): Promise<WorkOrderDto> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.execute(
        "INSERT INTO work_orders (company_id, finished_item_id, status, qty_planned, qty_completed, order_date, memo) VALUES (?, ?, 'PLANNED', ?, NULL, ?, ?)",
        [input.companyId, input.finishedItemId, input.qtyPlanned, input.orderDate, input.memo ?? null],
      );
      const id = (result as any).insertId as number;
      await conn.commit();
      const wo = await this.getWorkOrder(input.companyId, id);
      if (!wo) throw new Error("Work order not found after create");
      return wo;
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },

  async setWorkOrderStatus(companyId: number, orderId: number, status: WorkOrderStatus, qtyCompleted?: number | null): Promise<WorkOrderDto> {
    await pool.execute(
      "UPDATE work_orders SET status = ?, qty_completed = ? WHERE company_id = ? AND id = ?",
      [status, qtyCompleted ?? null, companyId, orderId],
    );
    const wo = await this.getWorkOrder(companyId, orderId);
    if (!wo) throw new Error("Work order not found after status update");
    return wo;
  },
};

