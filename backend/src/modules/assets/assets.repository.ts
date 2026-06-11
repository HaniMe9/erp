import { pool } from "../../db/pool";

import type { AssetDto, DepreciationEntryDto, MaintenanceScheduleDto } from "./assets.types";

export const assetsRepository = {
  async listAssets(companyId: number): Promise<AssetDto[]> {
    const [rows] = await pool.execute(
      `SELECT id, company_id, asset_code, name, category, status, acquisition_date,
              cost_value, salvage_value, useful_life_months, depreciation_start_date
       FROM assets
       WHERE company_id = ?
       ORDER BY id DESC`,
      [companyId],
    );
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      assetCode: r.asset_code as string,
      name: r.name as string,
      category: r.category as string | null,
      status: r.status as any,
      acquisitionDate: r.acquisition_date ? (r.acquisition_date as Date).toISOString().slice(0, 10) : null,
      costValue: Number(r.cost_value),
      salvageValue: Number(r.salvage_value),
      usefulLifeMonths: Number(r.useful_life_months),
      depreciationStartDate: r.depreciation_start_date ? (r.depreciation_start_date as Date).toISOString().slice(0, 10) : null,
    }));
  },

  async createAsset(input: {
    companyId: number;
    assetCode: string;
    name: string;
    category?: string | null;
    status: "ACTIVE" | "INACTIVE";
    acquisitionDate?: string | null;
    costValue: number;
    salvageValue: number;
    usefulLifeMonths: number;
    depreciationStartDate?: string | null;
  }): Promise<AssetDto> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.execute(
        `INSERT INTO assets
         (company_id, asset_code, name, category, status, acquisition_date, cost_value, salvage_value, useful_life_months, depreciation_start_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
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
        ],
      );
      const id = (result as any).insertId as number;
      await conn.commit();
      const assets = await this.listAssets(input.companyId);
      const created = assets.find((a) => a.id === id);
      if (!created) throw new Error("Asset not found after create");
      return created;
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },

  async getAsset(companyId: number, assetId: number): Promise<AssetDto | null> {
    const [rows] = await pool.execute(
      `SELECT id, company_id, asset_code, name, category, status, acquisition_date,
              cost_value, salvage_value, useful_life_months, depreciation_start_date
       FROM assets
       WHERE company_id = ? AND id = ?
       LIMIT 1`,
      [companyId, assetId],
    );
    const r = (rows as any[])[0];
    if (!r) return null;
    return {
      id: r.id as number,
      companyId: r.company_id as number,
      assetCode: r.asset_code as string,
      name: r.name as string,
      category: r.category as string | null,
      status: r.status as any,
      acquisitionDate: r.acquisition_date ? (r.acquisition_date as Date).toISOString().slice(0, 10) : null,
      costValue: Number(r.cost_value),
      salvageValue: Number(r.salvage_value),
      usefulLifeMonths: Number(r.useful_life_months),
      depreciationStartDate: r.depreciation_start_date ? (r.depreciation_start_date as Date).toISOString().slice(0, 10) : null,
    };
  },

  async listDepreciationEntries(companyId: number, assetId: number): Promise<DepreciationEntryDto[]> {
    const [rows] = await pool.execute(
      `SELECT id, company_id, asset_id, period_start_date, period_end_date, depreciation_amount
       FROM asset_depreciation_entries
       WHERE company_id = ? AND asset_id = ?
       ORDER BY id DESC`,
      [companyId, assetId],
    );
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      assetId: r.asset_id as number,
      periodStartDate: (r.period_start_date as Date).toISOString().slice(0, 10),
      periodEndDate: (r.period_end_date as Date).toISOString().slice(0, 10),
      depreciationAmount: Number(r.depreciation_amount),
    }));
  },

  async createDepreciationEntry(input: {
    companyId: number;
    assetId: number;
    periodStartDate: string;
    periodEndDate: string;
    depreciationAmount: number;
  }): Promise<void> {
    await pool.execute(
      `INSERT INTO asset_depreciation_entries
       (company_id, asset_id, period_start_date, period_end_date, depreciation_amount)
       VALUES (?, ?, ?, ?, ?)`,
      [input.companyId, input.assetId, input.periodStartDate, input.periodEndDate, input.depreciationAmount],
    );
  },

  async listMaintenanceSchedules(companyId: number, assetId: number): Promise<MaintenanceScheduleDto[]> {
    const [rows] = await pool.execute(
      `SELECT id, company_id, asset_id, scheduled_date, notes, status
       FROM asset_maintenance_schedules
       WHERE company_id = ? AND asset_id = ?
       ORDER BY id DESC`,
      [companyId, assetId],
    );
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      assetId: r.asset_id as number,
      scheduledDate: (r.scheduled_date as Date).toISOString().slice(0, 10),
      notes: r.notes as string | null,
      status: r.status as string,
    }));
  },

  async createMaintenanceSchedule(input: {
    companyId: number;
    assetId: number;
    scheduledDate: string;
    notes?: string | null;
  }): Promise<void> {
    await pool.execute(
      `INSERT INTO asset_maintenance_schedules (company_id, asset_id, scheduled_date, notes)
       VALUES (?, ?, ?, ?)`,
      [input.companyId, input.assetId, input.scheduledDate, input.notes ?? null],
    );
  },
};

