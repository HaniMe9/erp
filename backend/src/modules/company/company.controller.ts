import type { Request, Response } from "express";
import { z } from "zod";

import { companyRepository } from "./company.repository";

const updateSettingsSchema = z.object({
  currencyCode: z.string().min(3).max(3),
  timezone: z.string().min(2),
  locale: z.string().min(2),
  fiscalYearStartMonth: z.coerce.number().int().min(1).max(12),
});

export const companyController = {
  async getSettings(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });

    const existing = await companyRepository.getSettings(companyId);
    return res.json({
      success: true,
      data:
        existing ?? {
          companyId,
          currencyCode: "USD",
          timezone: "UTC",
          locale: "en-US",
          fiscalYearStartMonth: 1,
        },
    });
  },

  async updateSettings(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });

    const parsed = updateSettingsSchema.parse(req.body);
    await companyRepository.upsertSettings({
      companyId,
      currencyCode: parsed.currencyCode.toUpperCase(),
      timezone: parsed.timezone,
      locale: parsed.locale,
      fiscalYearStartMonth: parsed.fiscalYearStartMonth,
    });
    const data = await companyRepository.getSettings(companyId);
    return res.json({ success: true, data });
  },
};

