"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scmRepository = void 0;
const pool_1 = require("../../db/pool");
exports.scmRepository = {
    async listReorderRules(companyId) {
        const [rows] = await pool_1.pool.execute(`SELECT rr.id, rr.company_id, rr.item_id, rr.warehouse_id,
              rr.reorder_level_qty, rr.reorder_target_qty,
              i.sku as item_sku, i.name as item_name,
              w.name as warehouse_name
       FROM reorder_rules rr
       JOIN items i ON i.id = rr.item_id
       JOIN warehouses w ON w.id = rr.warehouse_id
       WHERE rr.company_id = ?
       ORDER BY rr.id DESC`, [companyId]);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            itemId: r.item_id,
            itemSku: r.item_sku,
            itemName: r.item_name,
            warehouseId: r.warehouse_id,
            warehouseName: r.warehouse_name,
            reorderLevelQty: Number(r.reorder_level_qty),
            reorderTargetQty: Number(r.reorder_target_qty),
        }));
    },
    async createReorderRule(input) {
        const [result] = await pool_1.pool.execute("INSERT INTO reorder_rules (company_id, item_id, warehouse_id, reorder_level_qty, reorder_target_qty) VALUES (?, ?, ?, ?, ?)", [input.companyId, input.itemId, input.warehouseId, input.reorderLevelQty, input.reorderTargetQty]);
        const id = result.insertId;
        const rules = await this.listReorderRules(input.companyId);
        const created = rules.find((r) => r.id === id);
        if (!created)
            throw new Error("Reorder rule not found after create");
        return created;
    },
    async deleteReorderRule(companyId, id) {
        await pool_1.pool.execute("DELETE FROM reorder_rules WHERE company_id = ? AND id = ?", [companyId, id]);
    },
};
//# sourceMappingURL=scm.repository.js.map