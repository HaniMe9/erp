import type { Express } from "express";
import { authRouter } from "./modules/auth/auth.routes";
import { financeRouter } from "./modules/finance/finance.routes";
import { inventoryRouter } from "./modules/inventory/inventory.routes";
import { salesRouter } from "./modules/sales/sales.routes";
import { hrmRouter } from "./modules/hrm/hrm.routes";
import { procurementRouter } from "./modules/procurement/procurement.routes";
import { manufacturingRouter } from "./modules/manufacturing/manufacturing.routes";
import { projectsRouter } from "./modules/projects/projects.routes";
import { scmRouter } from "./modules/scm/scm.routes";
import { assetsRouter } from "./modules/assets/assets.routes";
import { dmsRouter } from "./modules/dms/dms.routes";
import { workflowRouter } from "./modules/workflow/workflow.routes";
import { biRouter } from "./modules/bi/bi.routes";
import { auditRouter } from "./modules/audit/audit.routes";
import { companyRouter } from "./modules/company/company.routes";

export const registerRoutes = (app: Express) => {
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/finance", financeRouter);
  app.use("/api/v1/inventory", inventoryRouter);
  app.use("/api/v1/sales", salesRouter);
  app.use("/api/v1/hrm", hrmRouter);
  app.use("/api/v1/procurement", procurementRouter);
  app.use("/api/v1/manufacturing", manufacturingRouter);
  app.use("/api/v1/projects", projectsRouter);
  app.use("/api/v1/scm", scmRouter);
  app.use("/api/v1/assets", assetsRouter);
  app.use("/api/v1/dms", dmsRouter);
  app.use("/api/v1/workflow", workflowRouter);
  app.use("/api/v1/bi", biRouter);
  app.use("/api/v1/admin", auditRouter);
  app.use("/api/v1/company", companyRouter);
};

