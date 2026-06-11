"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.companyController = void 0;
const zod_1 = require("zod");
const company_repository_1 = require("./company.repository");
const updateSettingsSchema = zod_1.z.object({
    currencyCode: zod_1.z.string().min(3).max(3),
    timezone: zod_1.z.string().min(2),
    locale: zod_1.z.string().min(2),
    fiscalYearStartMonth: zod_1.z.coerce.number().int().min(1).max(12),
});
exports.companyController = {
    async getSettings(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const existing = await company_repository_1.companyRepository.getSettings(companyId);
        return res.json({
            success: true,
            data: existing ?? {
                companyId,
                currencyCode: "USD",
                timezone: "UTC",
                locale: "en-US",
                fiscalYearStartMonth: 1,
            },
        });
    },
    async updateSettings(req, res) {
        const companyId = req.user?.companyId;
        if (!companyId)
            return res.status(401).json({ success: false, error: { message: "Unauthorized" } });
        const parsed = updateSettingsSchema.parse(req.body);
        await company_repository_1.companyRepository.upsertSettings({
            companyId,
            currencyCode: parsed.currencyCode.toUpperCase(),
            timezone: parsed.timezone,
            locale: parsed.locale,
            fiscalYearStartMonth: parsed.fiscalYearStartMonth,
        });
        const data = await company_repository_1.companyRepository.getSettings(companyId);
        return res.json({ success: true, data });
    },
};
//# sourceMappingURL=company.controller.js.map