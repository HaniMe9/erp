"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assetsRepository = void 0;
const pool_1 = require("../../db/pool");
exports.assetsRepository = {
    async listAssets(companyId) {
        const [rows] = await pool_1.pool.execute(`SELECT id, company_id, asset_code, name, category, status, acquisition_date,
              cost_value, salvage_value, useful_life_months, depreciation_start_date
       FROM assets
       WHERE company_id = ?
       ORDER BY id DESC`, [companyId]);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            assetCode: r.asset_code,
            name: r.name,
            category: r.category,
            status: r.status,
            acquisitionDate: r.acquisition_date ? r.acquisition_date.toISOString().slice(0, 10) : null,
            costValue: Number(r.cost_value),
            salvageValue: Number(r.salvage_value),
            usefulLifeMonths: Number(r.useful_life_months),
            depreciationStartDate: r.depreciation_start_date ? r.depreciation_start_date.toISOString().slice(0, 10) : null,
        }));
    },
    async createAsset(input) {
        const conn = await pool_1.pool.getConnection();
        try {
            await conn.beginTransaction();
            const [result] = await conn.execute(`INSERT INTO assets
         (company_id, asset_code, name, category, status, acquisition_date, cost_value, salvage_value, useful_life_months, depreciation_start_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
                input.companyId,
                input.assetCode,
                input.name,
                input.category ?? null,
                input.status,
                input.acquisitionDate ?? null,
                input.costValue,
                input.salvageValue,
                input.usefulLifeMonths,
                input.depreciationStartDate ?? null,
            ]);
            const id = result.insertId;
            await conn.commit();
            const assets = await this.listAssets(input.companyId);
            const created = assets.find((a) => a.id === id);
            if (!created)
                throw new Error("Asset not found after create");
            return created;
        }
        catch (e) {
            await conn.rollback();
            throw e;
        }
        finally {
            conn.release();
        }
    },
    async getAsset(companyId, assetId) {
        const [rows] = await pool_1.pool.execute(`SELECT id, company_id, asset_code, name, category, status, acquisition_date,
              cost_value, salvage_value, useful_life_months, depreciation_start_date
       FROM assets
       WHERE company_id = ? AND id = ?
       LIMIT 1`, [companyId, assetId]);
        const r = rows[0];
        if (!r)
            return null;
        return {
            id: r.id,
            companyId: r.company_id,
            assetCode: r.asset_code,
            name: r.name,
            category: r.category,
            status: r.status,
            acquisitionDate: r.acquisition_date ? r.acquisition_date.toISOString().slice(0, 10) : null,
            costValue: Number(r.cost_value),
            salvageValue: Number(r.salvage_value),
            usefulLifeMonths: Number(r.useful_life_months),
            depreciationStartDate: r.depreciation_start_date ? r.depreciation_start_date.toISOString().slice(0, 10) : null,
        };
    },
    async listDepreciationEntries(companyId, assetId) {
        const [rows] = await pool_1.pool.execute(`SELECT id, company_id, asset_id, period_start_date, period_end_date, depreciation_amount
       FROM asset_depreciation_entries
       WHERE company_id = ? AND asset_id = ?
       ORDER BY id DESC`, [companyId, assetId]);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            assetId: r.asset_id,
            periodStartDate: r.period_start_date.toISOString().slice(0, 10),
            periodEndDate: r.period_end_date.toISOString().slice(0, 10),
            depreciationAmount: Number(r.depreciation_amount),
        }));
    },
    async createDepreciationEntry(input) {
        await pool_1.pool.execute(`INSERT INTO asset_depreciation_entries
       (company_id, asset_id, period_start_date, period_end_date, depreciation_amount)
       VALUES (?, ?, ?, ?, ?)`, [input.companyId, input.assetId, input.periodStartDate, input.periodEndDate, input.depreciationAmount]);
    },
    async listMaintenanceSchedules(companyId, assetId) {
        const [rows] = await pool_1.pool.execute(`SELECT id, company_id, asset_id, scheduled_date, notes, status
       FROM asset_maintenance_schedules
       WHERE company_id = ? AND asset_id = ?
       ORDER BY id DESC`, [companyId, assetId]);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            assetId: r.asset_id,
            scheduledDate: r.scheduled_date.toISOString().slice(0, 10),
            notes: r.notes,
            status: r.status,
        }));
    },
    async createMaintenanceSchedule(input) {
        await pool_1.pool.execute(`INSERT INTO asset_maintenance_schedules (company_id, asset_id, scheduled_date, notes)
       VALUES (?, ?, ?, ?)`, [input.companyId, input.assetId, input.scheduledDate, input.notes ?? null]);
    },
};
//# sourceMappingURL=assets.repository.js.map