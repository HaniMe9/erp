import type { RoleCode } from "../auth/AuthContext";

export type ErpModuleKey =
  | "DASHBOARD"
  | "PROFILE"
  | "FINANCE"
  | "INVENTORY"
  | "SALES"
  | "HRM"
  | "PROCUREMENT"
  | "MANUFACTURING"
  | "SCM"
  | "ASSETS"
  | "DMS"
  | "WORKFLOW"
  | "BI"
  | "PROJECTS"
  | "ADMIN"
  | "SETTINGS";

export type ErpModule = {
  key: ErpModuleKey;
  label: string;
  description: string;
  href: string;
  allowedRoles: RoleCode[]; // empty means nobody; explicit list keeps it predictable
};

export const ERP_MODULES: ErpModule[] = [
  {
    key: "DASHBOARD",
    label: "Dashboard",
    description: "Overview and quick links.",
    href: "/dashboard",
    allowedRoles: ["ADMIN", "FINANCE", "HR", "SALES", "INVENTORY", "EMPLOYEE"],
  },
  {
    key: "PROFILE",
    label: "Profile",
    description: "Your account, roles, and company context.",
    href: "/profile",
    allowedRoles: ["ADMIN", "FINANCE", "HR", "SALES", "INVENTORY", "EMPLOYEE"],
  },
  {
    key: "FINANCE",
    label: "Finance",
    description: "Chart of accounts, journal entries, and reports.",
    href: "/finance/chart-of-accounts",
    allowedRoles: ["ADMIN", "FINANCE"],
  },
  {
    key: "INVENTORY",
    label: "Inventory",
    description: "Items, warehouses, stock, and movements.",
    href: "/inventory/items",
    allowedRoles: ["ADMIN", "INVENTORY"],
  },
  {
    key: "SALES",
    label: "Sales",
    description: "Leads and sales orders.",
    href: "/sales/orders",
    allowedRoles: ["ADMIN", "SALES"],
  },
  {
    key: "HRM",
    label: "HRM",
    description: "Employees, attendance, and leave.",
    href: "/hrm/employees",
    allowedRoles: ["ADMIN", "HR"],
  },
  {
    key: "PROCUREMENT",
    label: "Procurement",
    description: "Suppliers and purchase orders.",
    href: "/procurement/suppliers",
    allowedRoles: ["ADMIN", "INVENTORY"],
  },
  {
    key: "MANUFACTURING",
    label: "Manufacturing",
    description: "BOMs and work orders.",
    href: "/manufacturing/boms",
    allowedRoles: ["ADMIN", "INVENTORY"],
  },
  {
    key: "SCM",
    label: "SCM",
    description: "Reorder rules and recommendations.",
    href: "/scm/reorder-rules",
    allowedRoles: ["ADMIN", "INVENTORY"],
  },
  {
    key: "ASSETS",
    label: "Assets",
    description: "Asset register and lifecycle tracking.",
    href: "/assets",
    allowedRoles: ["ADMIN", "FINANCE"],
  },
  {
    key: "DMS",
    label: "DMS",
    description: "Documents and versions.",
    href: "/dms/documents",
    allowedRoles: ["ADMIN", "FINANCE", "HR", "SALES", "INVENTORY", "EMPLOYEE"],
  },
  {
    key: "WORKFLOW",
    label: "Workflow",
    description: "Approvals and process tracking.",
    href: "/workflow/approvals",
    allowedRoles: ["ADMIN", "FINANCE", "HR", "SALES", "INVENTORY", "EMPLOYEE"],
  },
  {
    key: "BI",
    label: "BI / KPIs",
    description: "Executive KPIs and insights.",
    href: "/bi/kpis",
    allowedRoles: ["ADMIN", "FINANCE"],
  },
  {
    key: "PROJECTS",
    label: "Projects",
    description: "Projects and execution tracking.",
    href: "/projects",
    allowedRoles: ["ADMIN", "FINANCE", "HR", "SALES", "INVENTORY", "EMPLOYEE"],
  },
  {
    key: "ADMIN",
    label: "Admin",
    description: "Users, roles, and audit.",
    href: "/admin/users",
    allowedRoles: ["ADMIN"],
  },
  {
    key: "SETTINGS",
    label: "Company Settings",
    description: "Fiscal year, locale, timezone, and currency.",
    href: "/settings/company",
    allowedRoles: ["ADMIN"],
  },
];

export function modulesForRoles(roles: RoleCode[] | undefined | null): ErpModule[] {
  const roleList = roles ?? [];
  return ERP_MODULES.filter((m) => m.allowedRoles.some((r) => roleList.includes(r)));
}

