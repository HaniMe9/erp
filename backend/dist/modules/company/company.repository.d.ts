export type CompanySettingsRow = {
    company_id: number;
    currency_code: string;
    timezone: string;
    locale: string;
    fiscal_year_start_month: number;
};
export declare const companyRepository: {
    getSettings(companyId: number): Promise<CompanySettingsRow | null>;
    upsertSettings(input: {
        companyId: number;
        currencyCode: string;
        timezone: string;
        locale: string;
        fiscalYearStartMonth: number;
    }): Promise<void>;
};
//# sourceMappingURL=company.repository.d.ts.map