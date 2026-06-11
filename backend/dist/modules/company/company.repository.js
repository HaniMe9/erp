"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.companyRepository = void 0;
const pool_1 = require("../../db/pool");
exports.companyRepository = {
    async getSettings(companyId) {
        const [rows] = await pool_1.pool.execute(`SELECT company_id, currency_code, timezone, locale, fiscal_year_start_month
       FROM company_settings
       WHERE company_id = ?
       LIMIT 1`, [companyId]);
        return rows[0] ?? null;
    },
    async upsertSettings(input) {
        await pool_1.pool.execute(`INSERT INTO company_settings (company_id, currency_code, timezone, locale, fiscal_year_start_month)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         currency_code = VALUES(currency_code),
         timezone = VALUES(timezone),
         locale = VALUES(locale),
         fiscal_year_start_month = VALUES(fiscal_year_start_month)`, [input.companyId, input.currencyCode, input.timezone, input.locale, input.fiscalYearStartMonth]);
    },
};
//# sourceMappingURL=company.repository.js.map