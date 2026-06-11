"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.manufacturingRepository = void 0;
const pool_1 = require("../../db/pool");
exports.manufacturingRepository = {
    async listBoms(companyId) {
        const [rows] = await pool_1.pool.execute(`SELECT b.id, b.company_id, b.finished_item_id, b.name, b.status,
              fi.sku as finished_sku, fi.name as finished_name
       FROM boms b
       JOIN items fi ON fi.id = b.finished_item_id
       WHERE b.company_id = ?
       ORDER BY b.id DESC`, [companyId]);
        const boms = rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            finishedItemId: r.finished_item_id,
            finishedSku: r.finished_sku,
            finishedName: r.finished_name,
            name: r.name,
            status: r.status,
            lines: [],
        }));
        const ids = boms.map((b) => b.id);
        if (ids.length === 0)
            return boms;
        const placeholders = ids.map(() => "?").join(",");
        const [lineRows] = await pool_1.pool.execute(`SELECT bl.id, bl.bom_id, bl.component_item_id, bl.qty_per, bl.sort_order,
              ci.sku as component_sku, ci.name as component_name
       FROM bom_lines bl
       JOIN items ci ON ci.id = bl.component_item_id
       WHERE bl.bom_id IN (${placeholders})
       ORDER BY bl.bom_id ASC, bl.sort_order ASC`, ids);
        const linesByBom = new Map();
        for (const r of lineRows) {
            const line = {
                id: r.id,
                bomId: r.bom_id,
                componentItemId: r.component_item_id,
                componentSku: r.component_sku,
                componentName: r.component_name,
                qtyPer: Number(r.qty_per),
                sortOrder: Number(r.sort_order),
            };
            const arr = linesByBom.get(r.bom_id) ?? [];
            arr.push(line);
            linesByBom.set(r.bom_id, arr);
        }
        return boms.map((b) => ({ ...b, lines: linesByBom.get(b.id) ?? [] }));
    },
    async getBomByFinishedItem(companyId, finishedItemId) {
        const [rows] = await pool_1.pool.execute(`SELECT b.id, b.company_id, b.finished_item_id, b.name, b.status,
              fi.sku as finished_sku, fi.name as finished_name
       FROM boms b
       JOIN items fi ON fi.id = b.finished_item_id
       WHERE b.company_id = ? AND b.finished_item_id = ?
       LIMIT 1`, [companyId, finishedItemId]);
        const header = rows[0];
        if (!header)
            return null;
        const [lineRows] = await pool_1.pool.execute(`SELECT bl.id, bl.bom_id, bl.component_item_id, bl.qty_per, bl.sort_order,
              ci.sku as component_sku, ci.name as component_name
       FROM bom_lines bl
       JOIN items ci ON ci.id = bl.component_item_id
       WHERE bl.bom_id = ?
       ORDER BY bl.sort_order ASC`, [header.id]);
        const lines = lineRows.map((r) => ({
            id: r.id,
            bomId: r.bom_id,
            componentItemId: r.component_item_id,
            componentSku: r.component_sku,
            componentName: r.component_name,
            qtyPer: Number(r.qty_per),
            sortOrder: Number(r.sort_order),
        }));
        return {
            id: header.id,
            companyId: header.company_id,
            finishedItemId: header.finished_item_id,
            finishedSku: header.finished_sku,
            finishedName: header.finished_name,
            name: header.name,
            status: header.status,
            lines,
        };
    },
    async createOrReplaceBom(input) {
        // MVP: replace by deleting existing bom and lines, then inserting
        const conn = await pool_1.pool.getConnection();
        try {
            await conn.beginTransaction();
            const [existingRows] = await conn.execute("SELECT id FROM boms WHERE company_id = ? AND finished_item_id = ? LIMIT 1", [input.companyId, input.finishedItemId]);
            const existing = existingRows[0];
            if (existing) {
                await conn.execute("DELETE FROM boms WHERE id = ?", [existing.id]);
            }
            const [result] = await conn.execute("INSERT INTO boms (company_id, finished_item_id, name, status) VALUES (?, ?, ?, ?)", [input.companyId, input.finishedItemId, input.name, input.status]);
            const bomId = result.insertId;
            for (const line of input.lines) {
                await conn.execute("INSERT INTO bom_lines (bom_id, component_item_id, qty_per, sort_order) VALUES (?, ?, ?, ?)", [bomId, line.componentItemId, line.qtyPer, line.sortOrder]);
            }
            await conn.commit();
            const bom = await this.getBomByFinishedItem(input.companyId, input.finishedItemId);
            if (!bom)
                throw new Error("Bom not found after create");
            return bom;
        }
        catch (e) {
            await conn.rollback();
            throw e;
        }
        finally {
            conn.release();
        }
    },
    async listWorkOrders(companyId, input) {
        const limit = input.limit ?? 50;
        const [rows] = await pool_1.pool.execute(`SELECT wo.id, wo.company_id, wo.finished_item_id, wo.status, wo.qty_planned, wo.qty_completed, wo.order_date, wo.memo,
              fi.sku as finished_sku, fi.name as finished_name
       FROM work_orders wo
       JOIN items fi ON fi.id = wo.finished_item_id
       WHERE wo.company_id = ?
       ORDER BY wo.id DESC
       LIMIT ?`, [companyId, limit]);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            finishedItemId: r.finished_item_id,
            finishedSku: r.finished_sku,
            finishedName: r.finished_name,
            status: r.status,
            qtyPlanned: Number(r.qty_planned),
            qtyCompleted: r.qty_completed ? Number(r.qty_completed) : null,
            orderDate: r.order_date.toISOString().slice(0, 10),
            memo: r.memo,
        }));
    },
    async getWorkOrder(companyId, orderId) {
        const [rows] = await pool_1.pool.execute(`SELECT wo.id, wo.company_id, wo.finished_item_id, wo.status, wo.qty_planned, wo.qty_completed, wo.order_date, wo.memo,
              fi.sku as finished_sku, fi.name as finished_name
       FROM work_orders wo
       JOIN items fi ON fi.id = wo.finished_item_id
       WHERE wo.company_id = ? AND wo.id = ?
       LIMIT 1`, [companyId, orderId]);
        const r = rows[0];
        if (!r)
            return null;
        return {
            id: r.id,
            companyId: r.company_id,
            finishedItemId: r.finished_item_id,
            finishedSku: r.finished_sku,
            finishedName: r.finished_name,
            status: r.status,
            qtyPlanned: Number(r.qty_planned),
            qtyCompleted: r.qty_completed ? Number(r.qty_completed) : null,
            orderDate: r.order_date.toISOString().slice(0, 10),
            memo: r.memo,
        };
    },
    async createWorkOrder(input) {
        const conn = await pool_1.pool.getConnection();
        try {
            await conn.beginTransaction();
            const [result] = await conn.execute("INSERT INTO work_orders (company_id, finished_item_id, status, qty_planned, qty_completed, order_date, memo) VALUES (?, ?, 'PLANNED', ?, NULL, ?, ?)", [input.companyId, input.finishedItemId, input.qtyPlanned, input.orderDate, input.memo ?? null]);
            const id = result.insertId;
            await conn.commit();
            const wo = await this.getWorkOrder(input.companyId, id);
            if (!wo)
                throw new Error("Work order not found after create");
            return wo;
        }
        catch (e) {
            await conn.rollback();
            throw e;
        }
        finally {
            conn.release();
        }
    },
    async setWorkOrderStatus(companyId, orderId, status, qtyCompleted) {
        await pool_1.pool.execute("UPDATE work_orders SET status = ?, qty_completed = ? WHERE company_id = ? AND id = ?", [status, qtyCompleted ?? null, companyId, orderId]);
        const wo = await this.getWorkOrder(companyId, orderId);
        if (!wo)
            throw new Error("Work order not found after status update");
        return wo;
    },
};
//# sourceMappingURL=manufacturing.repository.js.map