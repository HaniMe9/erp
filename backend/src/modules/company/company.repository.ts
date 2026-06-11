import { pool } from "../../db/pool";

export type CompanySettingsRow = {
  company_id: number;
  currency_code: string;
  timezone: string;
  locale: string;
  fiscal_year_start_month: number;
};

export const companyRepository = {
  async getSettings(companyId: number): Promise<CompanySettingsRow | null> {
    const [rows] = await pool.execute(
      `SELECT company_id, currency_code, timezone, locale, fiscal_year_start_month
       FROM company_settings
       WHERE company_id = ?
       LIMIT 1`,
      [companyId],
    );
    return (rows as CompanySettingsRow[])[0] ?? null;
  },

  async upsertSettings(input: {
    companyId: number;
    currencyCode: string;
    timezone: string;
    locale: string;
    fiscalYearStartMonth: number;
  }): Promise<void> {
    await pool.execute(
      `INSERT INTO company_settings (company_id, currency_code, timezone, locale, fiscal_year_start_month)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         currency_code = VALUES(currency_code),
         timezone = VALUES(timezone),
         locale = VALUES(locale),
         fiscal_year_start_month = VALUES(fiscal_year_start_month)`,
      [input.companyId, input.currencyCode, input.timezone, input.locale, input.fiscalYearStartMonth],
    );
  },
};

