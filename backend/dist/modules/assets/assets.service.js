"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assetsService = void 0;
const zod_1 = require("zod");
const httpError_1 = require("../../utils/httpError");
const assets_repository_1 = require("./assets.repository");
const assetCreateSchema = zod_1.z.object({
    assetCode: zod_1.z.string().min(2).max(60),
    name: zod_1.z.string().min(2).max(200),
    category: zod_1.z.string().max(100).optional(),
    acquisitionDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    costValue: zod_1.z.coerce.number().positive(),
    salvageValue: zod_1.z.coerce.number().nonnegative().default(0),
    usefulLifeMonths: zod_1.z.coerce.number().int().positive(),
    depreciationStartDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});
const maintenanceSchema = zod_1.z.object({
    scheduledDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    notes: zod_1.z.string().max(255).optional(),
});
const depreciationSchema = zod_1.z.object({
    asOfDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
const monthPeriod = (asOfDate) => {
    const parts = asOfDate.split("-");
    const y = Number(parts[0]);
    const m = Number(parts[1]);
    if (!Number.isFinite(y) || !Number.isFinite(m) || m < 1 || m > 12)
        throw new httpError_1.HttpError(400, "Invalid asOfDate");
    const monthStart = new Date(Date.UTC(y, m - 1, 1));
    // last day: day 0 of next month
    const monthEnd = new Date(Date.UTC(y, m, 0));
    const pad = (n) => String(n).padStart(2, "0");
    const toYmd = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
    return { periodStartDate: toYmd(monthStart), periodEndDate: toYmd(monthEnd) };
};
exports.assetsService = {
    async listAssets(companyId) {
        return assets_repository_1.assetsRepository.listAssets(companyId);
    },
    async createAsset(companyId, input) {
        const parsed = assetCreateSchema.parse(input);
        return assets_repository_1.assetsRepository.createAsset({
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
    async listDepreciationEntries(companyId, assetId) {
        return assets_repository_1.assetsRepository.listDepreciationEntries(companyId, assetId);
    },
    async runDepreciation(companyId, assetId, input) {
        const parsed = depreciationSchema.parse(input);
        const asset = await assets_repository_1.assetsRepository.getAsset(companyId, assetId);
        if (!asset)
            throw new httpError_1.HttpError(404, "Asset not found");
        if (asset.status !== "ACTIVE")
            throw new httpError_1.HttpError(400, "Asset is not active");
        if (asset.usefulLifeMonths <= 0)
            throw new httpError_1.HttpError(400, "Invalid useful life months");
        const { periodStartDate, periodEndDate } = monthPeriod(parsed.asOfDate);
        const monthlyDepreciation = (asset.costValue - asset.salvageValue) / asset.usefulLifeMonths;
        if (monthlyDepreciation < 0)
            throw new httpError_1.HttpError(400, "Invalid depreciation calculation");
        try {
            await assets_repository_1.assetsRepository.createDepreciationEntry({
                companyId,
                assetId,
                periodStartDate,
                periodEndDate,
                depreciationAmount: Number(monthlyDepreciation.toFixed(2)),
            });
        }
        catch (e) {
            // duplicate key => already depreciated for the period
            throw new httpError_1.HttpError(409, "Depreciation already exists for this period");
        }
    },
    async listMaintenance(companyId, assetId) {
        return assets_repository_1.assetsRepository.listMaintenanceSchedules(companyId, assetId);
    },
    async createMaintenance(companyId, assetId, input) {
        const parsed = maintenanceSchema.parse(input);
        await assets_repository_1.assetsRepository.createMaintenanceSchedule({
            companyId,
            assetId,
            scheduledDate: parsed.scheduledDate,
            notes: parsed.notes ?? null,
        });
    },
};
//# sourceMappingURL=assets.service.js.map