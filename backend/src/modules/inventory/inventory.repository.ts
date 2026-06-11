import { pool } from "../../db/pool";

import type { ItemDto, InventoryMovementDto, WarehouseDto, StockRow, MovementType, UomDto } from "./inventory.types";

const normalizeMovementTypes = (t: string): MovementType => t as MovementType;

export const inventoryRepository = {
  async ensureUom(code: string, description = "Each"): Promise<number> {
    const [existing] = await pool.execute("SELECT id FROM uoms WHERE code = ? LIMIT 1", [code]);
    const row = (existing as any[])[0];
    if (row) return row.id as number;
    const [result] = await pool.execute(
      "INSERT INTO uoms (code, description) VALUES (?, ?)",
      [code, description],
    );
    return (result as any).insertId as number;
  },

  async listItems(companyId: number): Promise<ItemDto[]> {
    const [rows] = await pool.execute(
      `SELECT i.id, i.company_id, i.sku, i.name, i.category, i.uom_id, i.cost_method,
              u.code as uom_code
       FROM items i
       JOIN uoms u ON u.id = i.uom_id
       WHERE i.company_id = ?
       ORDER BY i.sku ASC`,
      [companyId],
    );
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      sku: r.sku as string,
      name: r.name as string,
      category: r.category as string | null,
      uomId: r.uom_id as number,
      uomCode: r.uom_code as string,
      costMethod: r.cost_method as string,
    }));
  },

  async createItem(input: {
    companyId: number;
    sku: string;
    name: string;
    category?: string | null;
    uomCode?: string;
    costMethod?: string;
  }): Promise<ItemDto> {
    const uomCode = input.uomCode ?? "EA";
    const uomId = await this.ensureUom(uomCode);
    const [result] = await pool.execute(
      "INSERT INTO items (company_id, sku, name, category, uom_id, cost_method) VALUES (?, ?, ?, ?, ?, ?)",
      [input.companyId, input.sku, input.name, input.category ?? null, uomId, input.costMethod ?? "STANDARD"],
    );
    const id = (result as any).insertId as number;
    const created = await this.getItem(input.companyId, id);
    if (!created) throw new Error("Failed to create item");
    return created;
  },

  async getItem(companyId: number, id: number): Promise<ItemDto | null> {
    const [rows] = await pool.execute(
      `SELECT i.id, i.company_id, i.sku, i.name, i.category, i.uom_id, i.cost_method,
              u.code as uom_code
       FROM items i
       JOIN uoms u ON u.id = i.uom_id
       WHERE i.company_id = ? AND i.id = ? LIMIT 1`,
      [companyId, id],
    );
    const r = (rows as any[])[0];
    if (!r) return null;
    return {
      id: r.id as number,
      companyId: r.company_id as number,
      sku: r.sku as string,
      name: r.name as string,
      category: r.category as string | null,
      uomId: r.uom_id as number,
      uomCode: r.uom_code as string,
      costMethod: r.cost_method as string,
    };
  },

  async updateItem(input: {
    companyId: number;
    id: number;
    sku: string;
    name: string;
    category?: string | null;
    uomCode?: string;
    costMethod?: string;
  }): Promise<ItemDto> {
    const item = await this.getItem(input.companyId, input.id);
    if (!item) throw new Error("Item not found");
    const uomCode = input.uomCode ?? item.uomCode ?? "EA";
    const uomId = await this.ensureUom(uomCode);

    await pool.execute(
      "UPDATE items SET sku = ?, name = ?, category = ?, uom_id = ?, cost_method = ? WHERE company_id = ? AND id = ?",
      [input.sku, input.name, input.category ?? null, uomId, input.costMethod ?? item.costMethod, input.companyId, input.id],
    );
    const updated = await this.getItem(input.companyId, input.id);
    if (!updated) throw new Error("Item not found");
    return updated;
  },

  async deleteItem(companyId: number, id: number): Promise<void> {
    await pool.execute("DELETE FROM items WHERE company_id = ? AND id = ?", [companyId, id]);
  },

  async listWarehouses(companyId: number): Promise<WarehouseDto[]> {
    const [rows] = await pool.execute(
      "SELECT id, company_id, name, location FROM warehouses WHERE company_id = ? ORDER BY name ASC",
      [companyId],
    );
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      name: r.name as string,
      location: r.location as string | null,
    }));
  },

  async createWarehouse(input: { companyId: number; name: string; location?: string | null }): Promise<WarehouseDto> {
    const [result] = await pool.execute(
      "INSERT INTO warehouses (company_id, name, location) VALUES (?, ?, ?)",
      [input.companyId, input.name, input.location ?? null],
    );
    const id = (result as any).insertId as number;
    const [rows] = await pool.execute("SELECT id, company_id, name, location FROM warehouses WHERE company_id = ? AND id = ? LIMIT 1", [
      input.companyId,
      id,
    ]);
    const r = (rows as any[])[0];
    if (!r) throw new Error("Warehouse not found after create");
    return { id: r.id, companyId: r.company_id, name: r.name, location: r.location };
  },

  async updateWarehouse(input: { companyId: number; id: number; name: string; location?: string | null }): Promise<WarehouseDto> {
    await pool.execute("UPDATE warehouses SET name = ?, location = ? WHERE company_id = ? AND id = ?", [
      input.name,
      input.location ?? null,
      input.companyId,
      input.id,
    ]);
    const [rows] = await pool.execute("SELECT id, company_id, name, location FROM warehouses WHERE company_id = ? AND id = ? LIMIT 1", [
      input.companyId,
      input.id,
    ]);
    const r = (rows as any[])[0];
    if (!r) throw new Error("Warehouse not found");
    return { id: r.id, companyId: r.company_id, name: r.name, location: r.location };
  },

  async deleteWarehouse(companyId: number, id: number): Promise<void> {
    await pool.execute("DELETE FROM warehouses WHERE company_id = ? AND id = ?", [companyId, id]);
  },

  async getCurrentStock(companyId: number, itemId: number, warehouseId: number): Promise<number> {
    const [rows] = await pool.execute(
      "SELECT COALESCE(SUM(qty), 0) as qty FROM inventory_movements WHERE company_id = ? AND item_id = ? AND warehouse_id = ?",
      [companyId, itemId, warehouseId],
    );
    const r = (rows as any[])[0];
    return Number(r?.qty ?? 0);
  },

  async stockOverview(companyId: number, itemId: number): Promise<StockRow[]> {
    const [rows] = await pool.execute(
      `SELECT
        w.id as warehouseId,
        w.name as warehouseName,
        COALESCE(SUM(m.qty), 0) as qty,
        i.id as itemId,
        i.sku as sku,
        i.name as itemName
      FROM warehouses w
      JOIN items i ON i.id = ? AND i.company_id = w.company_id
      LEFT JOIN inventory_movements m
        ON m.warehouse_id = w.id AND m.item_id = i.id AND m.company_id = w.company_id
      WHERE w.company_id = ?
      GROUP BY w.id, i.id
      ORDER BY w.name ASC`,
      [itemId, companyId],
    );
    return (rows as any[]).map((r) => ({
      itemId: r.itemId as number,
      sku: r.sku as string,
      itemName: r.itemName as string,
      warehouseId: r.warehouseId as number,
      warehouseName: r.warehouseName as string,
      qty: Number(r.qty),
    }));
  },

  async listMovements(
    companyId: number,
    input: { from?: string; to?: string; limit?: number; itemId?: number },
  ): Promise<InventoryMovementDto[]> {
    const limit = input.limit ?? 50;
    const params: any[] = [companyId];
    const where: string[] = ["m.company_id = ?"];
    if (input.from) {
      where.push("m.movement_date >= ?");
      params.push(input.from);
    }
    if (input.to) {
      where.push("m.movement_date <= ?");
      params.push(input.to);
    }
    if (input.itemId) {
      where.push("m.item_id = ?");
      params.push(input.itemId);
    }

    const sql = `
      SELECT
        m.id, m.company_id, m.item_id, i.sku as item_sku,
        m.warehouse_id, w.name as warehouse_name,
        m.movement_type, m.qty,
        m.reference_type, m.reference_id,
        m.movement_date
      FROM inventory_movements m
      JOIN items i ON i.id = m.item_id
      JOIN warehouses w ON w.id = m.warehouse_id
      WHERE ${where.join(" AND ")}
      ORDER BY m.movement_date DESC, m.id DESC
      LIMIT ?
    `;
    params.push(limit);
    const [rows] = await pool.execute(sql, params);
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      itemId: r.item_id as number,
      itemSku: r.item_sku as string,
      warehouseId: r.warehouse_id as number,
      warehouseName: r.warehouse_name as string,
      movementType: r.movement_type as string,
      qty: Number(r.qty),
      referenceType: r.reference_type as string | null,
      referenceId: r.reference_id as number | null,
      movementDate: (r.movement_date as Date).toISOString().slice(0, 10),
    }));
  },

  async createMovements(input: {
    companyId: number;
    itemId: number;
    movementDate: string; // YYYY-MM-DD
    movementType: MovementType;
    qty: number; // always positive from API; repository will sign based on movementType
    warehouseId?: number; // for receipt/issue
    fromWarehouseId?: number; // for transfer out
    toWarehouseId?: number; // for transfer in
    referenceType?: string;
    referenceId?: number;
  }): Promise<InventoryMovementDto[]> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const created: InventoryMovementDto[] = [];
      const base = {
        companyId: input.companyId,
        itemId: input.itemId,
        referenceType: input.referenceType ?? null,
        referenceId: input.referenceId ?? null,
        movementDate: input.movementDate,
      };

      if (input.movementType === "RECEIPT") {
        if (!input.warehouseId) throw new Error("warehouseId required for receipt");
        await conn.execute(
          "INSERT INTO inventory_movements (company_id, item_id, warehouse_id, movement_type, qty, reference_type, reference_id, movement_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
          [base.companyId, base.itemId, input.warehouseId, "RECEIPT", input.qty, base.referenceType, base.referenceId, base.movementDate],
        );
      } else if (input.movementType === "ISSUE") {
        if (!input.warehouseId) throw new Error("warehouseId required for issue");
        await conn.execute(
          "INSERT INTO inventory_movements (company_id, item_id, warehouse_id, movement_type, qty, reference_type, reference_id, movement_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
          [base.companyId, base.itemId, input.warehouseId, "ISSUE", -input.qty, base.referenceType, base.referenceId, base.movementDate],
        );
      } else if (input.movementType === "TRANSFER_OUT") {
        if (!input.fromWarehouseId) throw new Error("fromWarehouseId required for transfer_out");
        await conn.execute(
          "INSERT INTO inventory_movements (company_id, item_id, warehouse_id, movement_type, qty, reference_type, reference_id, movement_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
          [base.companyId, base.itemId, input.fromWarehouseId, "TRANSFER_OUT", -input.qty, base.referenceType, base.referenceId, base.movementDate],
        );
      } else if (input.movementType === "TRANSFER_IN") {
        if (!input.toWarehouseId) throw new Error("toWarehouseId required for transfer_in");
        await conn.execute(
          "INSERT INTO inventory_movements (company_id, item_id, warehouse_id, movement_type, qty, reference_type, reference_id, movement_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
          [base.companyId, base.itemId, input.toWarehouseId, "TRANSFER_IN", input.qty, base.referenceType, base.referenceId, base.movementDate],
        );
      } else if (input.movementType === "TRANSFER") {
        if (!input.fromWarehouseId || !input.toWarehouseId) throw new Error("fromWarehouseId and toWarehouseId required for transfer");
        await conn.execute(
          "INSERT INTO inventory_movements (company_id, item_id, warehouse_id, movement_type, qty, reference_type, reference_id, movement_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
          [base.companyId, base.itemId, input.fromWarehouseId, "TRANSFER_OUT", -input.qty, base.referenceType, base.referenceId, base.movementDate],
        );
        await conn.execute(
          "INSERT INTO inventory_movements (company_id, item_id, warehouse_id, movement_type, qty, reference_type, reference_id, movement_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
          [base.companyId, base.itemId, input.toWarehouseId, "TRANSFER_IN", input.qty, base.referenceType, base.referenceId, base.movementDate],
        );
      } else {
        throw new Error(`Unsupported movementType: ${input.movementType}`);
      }

      // Query the movements we just inserted is cumbersome without ids; keep MVP simple by returning refreshed list filtered by itemId/date
      await conn.commit();

      return this.listMovements(input.companyId, {
        from: input.movementDate,
        to: input.movementDate,
        itemId: input.itemId,
        limit: 50,
      });
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },
};

