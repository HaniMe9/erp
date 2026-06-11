import { pool } from "../../db/pool";

import type { ReorderRuleDto } from "./scm.types";

export const scmRepository = {
  async listReorderRules(companyId: number): Promise<ReorderRuleDto[]> {
    const [rows] = await pool.execute(
      `SELECT rr.id, rr.company_id, rr.item_id, rr.warehouse_id,
              rr.reorder_level_qty, rr.reorder_target_qty,
              i.sku as item_sku, i.name as item_name,
              w.name as warehouse_name
       FROM reorder_rules rr
       JOIN items i ON i.id = rr.item_id
       JOIN warehouses w ON w.id = rr.warehouse_id
       WHERE rr.company_id = ?
       ORDER BY rr.id DESC`,
      [companyId],
    );
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      itemId: r.item_id as number,
      itemSku: r.item_sku as string,
      itemName: r.item_name as string,
      warehouseId: r.warehouse_id as number,
      warehouseName: r.warehouse_name as string,
      reorderLevelQty: Number(r.reorder_level_qty),
      reorderTargetQty: Number(r.reorder_target_qty),
    }));
  },

  async createReorderRule(input: {
    companyId: number;
    itemId: number;
    warehouseId: number;
    reorderLevelQty: number;
    reorderTargetQty: number;
  }): Promise<ReorderRuleDto> {
    const [result] = await pool.execute(
      "INSERT INTO reorder_rules (company_id, item_id, warehouse_id, reorder_level_qty, reorder_target_qty) VALUES (?, ?, ?, ?, ?)",
      [input.companyId, input.itemId, input.warehouseId, input.reorderLevelQty, input.reorderTargetQty],
    );
    const id = (result as any).insertId as number;
    const rules = await this.listReorderRules(input.companyId);
    const created = rules.find((r) => r.id === id);
    if (!created) throw new Error("Reorder rule not found after create");
    return created;
  },

  async deleteReorderRule(companyId: number, id: number): Promise<void> {
    await pool.execute("DELETE FROM reorder_rules WHERE company_id = ? AND id = ?", [companyId, id]);
  },
};

