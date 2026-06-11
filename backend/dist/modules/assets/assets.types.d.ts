export type AssetStatus = "ACTIVE" | "INACTIVE";
export type AssetDto = {
    id: number;
    companyId: number;
    assetCode: string;
    name: string;
    category: string | null;
    status: AssetStatus;
    acquisitionDate: string | null;
    costValue: number;
    salvageValue: number;
    usefulLifeMonths: number;
    depreciationStartDate: string | null;
};
export type DepreciationEntryDto = {
    id: number;
    companyId: number;
    assetId: number;
    periodStartDate: string;
    periodEndDate: string;
    depreciationAmount: number;
};
export type MaintenanceScheduleDto = {
    id: number;
    companyId: number;
    assetId: number;
    scheduledDate: string;
    notes: string | null;
    status: string;
};
//# sourceMappingURL=assets.types.d.ts.map