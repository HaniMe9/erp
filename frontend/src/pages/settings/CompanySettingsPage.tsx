import { useEffect, useMemo, useState, type FormEvent } from "react";

import { useAuth } from "../../auth/useAuth";
import { apiFetch } from "../../lib/api";

type CompanySettings = {
  company_id?: number;
  companyId?: number;
  currency_code?: string;
  currencyCode: string;
  timezone: string;
  locale: string;
  fiscal_year_start_month?: number;
  fiscalYearStartMonth: number;
};

const normalize = (raw: CompanySettings): CompanySettings => ({
  currencyCode: raw.currencyCode ?? raw.currency_code ?? "USD",
  timezone: raw.timezone ?? "UTC",
  locale: raw.locale ?? "en-US",
  fiscalYearStartMonth: raw.fiscalYearStartMonth ?? raw.fiscal_year_start_month ?? 1,
});

export function CompanySettingsPage() {
  const { accessToken } = useAuth();
  const token = useMemo(() => accessToken ?? "", [accessToken]);
  const [settings, setSettings] = useState<CompanySettings>({
    currencyCode: "USD",
    timezone: "UTC",
    locale: "en-US",
    fiscalYearStartMonth: 1,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!token) return;
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch<CompanySettings>("/api/v1/company/settings", {
          method: "GET",
          token,
        });
        setSettings(normalize(data));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load settings");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const updated = await apiFetch<CompanySettings>("/api/v1/company/settings", {
        method: "PUT",
        token,
        body: JSON.stringify(settings),
      });
      setSettings(normalize(updated));
      setMessage("Settings saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">Company Settings</h1>
      <p className="page-subtitle">Central ERP settings for this company.</p>
      {loading ? <p>Loading settings...</p> : null}
      {error ? <p className="auth-error">{error}</p> : null}
      {message ? <p className="success-note">{message}</p> : null}

      <form onSubmit={save} className="settings-form">
        <div className="auth-field">
          <label htmlFor="currencyCode">Currency (3 letters)</label>
          <input
            id="currencyCode"
            value={settings.currencyCode}
            maxLength={3}
            onChange={(e) => setSettings((prev) => ({ ...prev, currencyCode: e.target.value.toUpperCase() }))}
          />
        </div>
        <div className="auth-field">
          <label htmlFor="timezone">Timezone</label>
          <input
            id="timezone"
            value={settings.timezone}
            onChange={(e) => setSettings((prev) => ({ ...prev, timezone: e.target.value }))}
          />
        </div>
        <div className="auth-field">
          <label htmlFor="locale">Locale</label>
          <input
            id="locale"
            value={settings.locale}
            onChange={(e) => setSettings((prev) => ({ ...prev, locale: e.target.value }))}
          />
        </div>
        <div className="auth-field">
          <label htmlFor="fiscalYearStartMonth">Fiscal year starts (1-12)</label>
          <input
            id="fiscalYearStartMonth"
            type="number"
            min={1}
            max={12}
            value={settings.fiscalYearStartMonth}
            onChange={(e) =>
              setSettings((prev) => ({ ...prev, fiscalYearStartMonth: Number(e.target.value || 1) }))
            }
          />
        </div>
        <button className="auth-button" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save settings"}
        </button>
      </form>
    </div>
  );
}

