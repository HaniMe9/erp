import type { AssetDto, DepreciationEntryDto, MaintenanceScheduleDto } from "./assets.types";
export declare const assetsRepository: {
    listAssets(companyId: number): Promise<AssetDto[]>;
    createAsset(input: {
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
    }): Promise<AssetDto>;
    getAsset(companyId: number, assetId: number): Promise<AssetDto | null>;
    listDepreciationEntries(companyId: number, assetId: number): Promise<DepreciationEntryDto[]>;
    createDepreciationEntry(input: {
        companyId: number;
        assetId: number;
        periodStartDate: string;
        periodEndDate: string;
        depreciationAmount: number;
    }): Promise<void>;
    listMaintenanceSchedules(companyId: number, assetId: number): Promise<MaintenanceScheduleDto[]>;
    createMaintenanceSchedule(input: {
        companyId: number;
        assetId: number;
        scheduledDate: string;
        notes?: string | null;
    }): Promise<void>;
};
//# sourceMappingURL=assets.repository.d.ts.map