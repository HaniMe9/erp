import type { ReorderRuleDto } from "./scm.types";
export declare const scmRepository: {
    listReorderRules(companyId: number): Promise<ReorderRuleDto[]>;
    createReorderRule(input: {
        companyId: number;
        itemId: number;
        warehouseId: number;
        reorderLevelQty: number;
        reorderTargetQty: number;
    }): Promise<ReorderRuleDto>;
    deleteReorderRule(companyId: number, id: number): Promise<void>;
};
//# sourceMappingURL=scm.repository.d.ts.map