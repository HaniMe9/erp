export type ReorderRuleDto = {
    id: number;
    companyId: number;
    itemId: number;
    itemSku: string;
    itemName: string;
    warehouseId: number;
    warehouseName: string;
    reorderLevelQty: number;
    reorderTargetQty: number;
};
export type ReorderRecommendationDto = {
    ruleId: number;
    itemId: number;
    itemSku: string;
    itemName: string;
    warehouseId: number;
    warehouseName: string;
    currentStock: number;
    reorderLevelQty: number;
    suggestedQty: number;
};
//# sourceMappingURL=scm.types.d.ts.map