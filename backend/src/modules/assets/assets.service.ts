import { z } from "zod";

import { HttpError } from "../../utils/httpError";
import { assetsRepository } from "./assets.repository";

const assetCreateSchema = z.object({
  assetCode: z.string().min(2).max(60),
  name: z.string().min(2).max(200),
  category: z.string().max(100).optional(),
  acquisitionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  costValue: z.coerce.number().positive(),
  salvageValue: z.coerce.number().nonnegative().default(0),
  usefulLifeMonths: z.coerce.number().int().positive(),
  depreciationStartDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

const maintenanceSchema = z.object({
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().max(255).optional(),
});

const depreciationSchema = z.object({
  asOfDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

const monthPeriod = (asOfDate: string) => {
  const parts = asOfDate.split("-");
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  if (!Number.isFinite(y) || !Number.isFinite(m) || m < 1 || m > 12) throw new HttpError(400, "Invalid asOfDate");

  const monthStart = new Date(Date.UTC(y, m - 1, 1));
  // last day: day 0 of next month
  const monthEnd = new Date(Date.UTC(y, m, 0));
  const pad = (n: number) => String(n).padStart(2, "0");
  const toYmd = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  return { periodStartDate: toYmd(monthStart), periodEndDate: toYmd(monthEnd) };
};

export const assetsService = {
  async listAssets(companyId: number) {
    return assetsRepository.listAssets(companyId);
  },

  async createAsset(companyId: number, input: unknown) {
    const parsed = assetCreateSchema.parse(input);
    return assetsRepository.createAsset({
      companyId,
      assetCode: parsed.assetCode,
      name: parsed.name,
      category: parsed.category ?? null,
      status: "ACTIVE",
      acquisitionDate: parsed.acquisitionDate ?? null,
      costValue: Number(parsed.costValue),
      salvageValue: Number(parsed.salvageValue),
      usefulLifeMonths: Number(parsed.usefulLifeMonths),
      depreciationStartDate: parsed.depreciationStartDate ?? null,
    });
  },

  async listDepreciationEntries(companyId: number, assetId: number) {
    return assetsRepository.listDepreciationEntries(companyId, assetId);
  },

  async runDepreciation(companyId: number, assetId: number, input: unknown): Promise<void> {
    const parsed = depreciationSchema.parse(input);
    const asset = await assetsRepository.getAsset(companyId, assetId);
    if (!asset) throw new HttpError(404, "Asset not found");
    if (asset.status !== "ACTIVE") throw new HttpError(400, "Asset is not active");
    if (asset.usefulLifeMonths <= 0) throw new HttpError(400, "Invalid useful life months");

    const { periodStartDate, periodEndDate } = monthPeriod(parsed.asOfDate);
    const monthlyDepreciation = (asset.costValue - asset.salvageValue) / asset.usefulLifeMonths;
    if (monthlyDepreciation < 0) throw new HttpError(400, "Invalid depreciation calculation");

    try {
      await assetsRepository.createDepreciationEntry({
        companyId,
        assetId,
        periodStartDate,
        periodEndDate,
        depreciationAmount: Number(monthlyDepreciation.toFixed(2)),
      });
    } catch (e) {
      // duplicate key => already depreciated for the period
      throw new HttpError(409, "Depreciation already exists for this period");
    }
  },

  async listMaintenance(companyId: number, assetId: number) {
    return assetsRepository.listMaintenanceSchedules(companyId, assetId);
  },

  async createMaintenance(companyId: number, assetId: number, input: unknown): Promise<void> {
    const parsed = maintenanceSchema.parse(input);
    await assetsRepository.createMaintenanceSchedule({
      companyId,
      assetId,
      scheduledDate: parsed.scheduledDate,
      notes: parsed.notes ?? null,
    });
  },
};

