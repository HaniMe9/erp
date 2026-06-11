import type { ReorderRecommendationDto } from "./scm.types";
export declare const scmService: {
    listReorderRules(companyId: number): Promise<import("./scm.types").ReorderRuleDto[]>;
    createReorderRule(companyId: number, input: unknown): Promise<import("./scm.types").ReorderRuleDto>;
    deleteReorderRule(companyId: number, id: number): Promise<void>;
    recommendations(companyId: number): Promise<ReorderRecommendationDto[]>;
};
//# sourceMappingURL=scm.service.d.ts.map