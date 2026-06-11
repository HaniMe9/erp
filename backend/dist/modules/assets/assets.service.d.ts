export declare const assetsService: {
    listAssets(companyId: number): Promise<import("./assets.types").AssetDto[]>;
    createAsset(companyId: number, input: unknown): Promise<import("./assets.types").AssetDto>;
    listDepreciationEntries(companyId: number, assetId: number): Promise<import("./assets.types").DepreciationEntryDto[]>;
    runDepreciation(companyId: number, assetId: number, input: unknown): Promise<void>;
    listMaintenance(companyId: number, assetId: number): Promise<import("./assets.types").MaintenanceScheduleDto[]>;
    createMaintenance(companyId: number, assetId: number, input: unknown): Promise<void>;
};
//# sourceMappingURL=assets.service.d.ts.map