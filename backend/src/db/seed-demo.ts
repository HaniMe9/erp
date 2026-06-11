import bcrypt from "bcryptjs";

import { pool } from "../db/pool";

const DEMO_COMPANY_NAME = process.env.DEMO_COMPANY_NAME ?? "Demo ERP Company";
const ADMIN_EMAIL = process.env.DEMO_ADMIN_EMAIL ?? "admin@demo.local";
const ADMIN_PASSWORD = process.env.DEMO_ADMIN_PASSWORD ?? "admin123456";
const ADMIN_FULL_NAME = process.env.DEMO_ADMIN_FULL_NAME ?? "Demo Admin";

const DEMO_WAREHOUSE_NAME = process.env.DEMO_WAREHOUSE_NAME ?? "Main Warehouse";
const DEMO_ITEM_SKU = process.env.DEMO_ITEM_SKU ?? "SKU-001";
const DEMO_ITEM_NAME = process.env.DEMO_ITEM_NAME ?? "Test Item";

const DEMO_CUSTOMER_NAME = process.env.DEMO_CUSTOMER_NAME ?? "Demo Customer";
const DEMO_CUSTOMER_EMAIL = process.env.DEMO_CUSTOMER_EMAIL ?? "customer@demo.local";

const DEMO_ORDER_MEMO = process.env.DEMO_ORDER_MEMO ?? "Seed sales order #1";

const today = () => new Date().toISOString().slice(0, 10);

async function upsertCompany(): Promise<number> {
  const [rows] = await pool.execute("SELECT id FROM companies WHERE name = ? LIMIT 1", [DEMO_COMPANY_NAME]);
  const existing = (rows as any[])[0];
  if (existing) return existing.id as number;
  const [result] = await pool.execute("INSERT INTO companies (name) VALUES (?)", [DEMO_COMPANY_NAME]);
  return (result as any).insertId as number;
}

async function ensureRoleIds() {
  const [rows] = await pool.execute("SELECT id, code FROM roles WHERE code IN ('ADMIN','FINANCE','INVENTORY','SALES')", []);
  const map = new Map<string, number>();
  for (const r of rows as any[]) map.set(r.code as string, r.id as number);
  return map;
}

async function upsertAdmin(companyId: number) {
  const [userRows] = await pool.execute(
    "SELECT id FROM users WHERE company_id = ? AND email = ? LIMIT 1",
    [companyId, ADMIN_EMAIL],
  );
  const existing = (userRows as any[])[0];
  const userId = existing?.id as number | undefined;

  let ensuredUserId = userId;
  if (!ensuredUserId) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    const [result] = await pool.execute(
      "INSERT INTO users (company_id, email, full_name, password_hash) VALUES (?, ?, ?, ?)",
      [companyId, ADMIN_EMAIL, ADMIN_FULL_NAME, passwordHash],
    );
    ensuredUserId = (result as any).insertId as number;
  }

  const roles = await ensureRoleIds();
  const adminRoleId = roles.get("ADMIN");
  if (!adminRoleId) throw new Error("Role ADMIN not found. Did you run schema.sql?");

  const [urRows] = await pool.execute(
    "SELECT 1 FROM user_roles WHERE user_id = ? AND role_id = ? LIMIT 1",
    [ensuredUserId, adminRoleId],
  );
  if ((urRows as any[]).length === 0) {
    await pool.execute("INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)", [ensuredUserId, adminRoleId]);
  }

  return ensuredUserId;
}

async function ensureChartOfAccounts(companyId: number) {
  const accounts = [
    { code: "1000", name: "Accounts Receivable", type: "ASSET" },
    { code: "4000", name: "Sales Revenue", type: "REVENUE" },
    { code: "2000", name: "Accounts Payable", type: "LIABILITY" },
    { code: "5000", name: "Purchase Expense", type: "EXPENSE" },
  ] as const;

  for (const a of accounts) {
    const [rows] = await pool.execute(
      "SELECT id FROM chart_of_accounts WHERE company_id = ? AND code = ? LIMIT 1",
      [companyId, a.code],
    );
    if ((rows as any[]).length === 0) {
      await pool.execute(
        "INSERT INTO chart_of_accounts (company_id, code, name, type) VALUES (?, ?, ?, ?)",
        [companyId, a.code, a.name, a.type],
      );
    }
  }
}

async function ensureUom(code: string, description: string) {
  const [rows] = await pool.execute("SELECT id FROM uoms WHERE code = ? LIMIT 1", [code]);
  if ((rows as any[]).length > 0) return;
  await pool.execute("INSERT INTO uoms (code, description) VALUES (?, ?)", [code, description]);
}

async function upsertWarehouse(companyId: number) {
  const [rows] = await pool.execute("SELECT id FROM warehouses WHERE company_id = ? AND name = ? LIMIT 1", [
    companyId,
    DEMO_WAREHOUSE_NAME,
  ]);
  const existing = (rows as any[])[0];
  if (existing) return existing.id as number;
  const [result] = await pool.execute(
    "INSERT INTO warehouses (company_id, name, location) VALUES (?, ?, ?)",
    [companyId, DEMO_WAREHOUSE_NAME, "Demo location"],
  );
  return (result as any).insertId as number;
}

async function upsertItem(companyId: number) {
  const [rows] = await pool.execute("SELECT id FROM items WHERE company_id = ? AND sku = ? LIMIT 1", [companyId, DEMO_ITEM_SKU]);
  const existing = (rows as any[])[0];
  if (existing) return existing.id as number;

  await ensureUom("EA", "Each");
  const [uomRows] = await pool.execute("SELECT id FROM uoms WHERE code = ? LIMIT 1", ["EA"]);
  const uomId = (uomRows as any[])[0]?.id as number;
  if (!uomId) throw new Error("Failed to ensure UOM");

  const [result] = await pool.execute(
    "INSERT INTO items (company_id, sku, name, category, uom_id, cost_method) VALUES (?, ?, ?, ?, ?, ?)",
    [companyId, DEMO_ITEM_SKU, DEMO_ITEM_NAME, "General", uomId, "STANDARD"],
  );
  return (result as any).insertId as number;
}

async function upsertCustomer(companyId: number) {
  const [rows] = await pool.execute(
    "SELECT id FROM customers WHERE company_id = ? AND email = ? LIMIT 1",
    [companyId, DEMO_CUSTOMER_EMAIL],
  );
  const existing = (rows as any[])[0];
  if (existing) return existing.id as number;

  const [result] = await pool.execute(
    "INSERT INTO customers (company_id, name, email, phone) VALUES (?, ?, ?, ?)",
    [companyId, DEMO_CUSTOMER_NAME, DEMO_CUSTOMER_EMAIL, null],
  );
  return (result as any).insertId as number;
}

async function upsertSeedOrder(companyId: number, customerId: number, itemId: number, warehouseId: number) {
  const memo = DEMO_ORDER_MEMO;
  const [orderRows] = await pool.execute(
    "SELECT id FROM sales_orders WHERE company_id = ? AND customer_id = ? AND memo = ? AND status = 'DRAFT' LIMIT 1",
    [companyId, customerId, memo],
  );
  const existing = (orderRows as any[])[0];
  let orderId = existing?.id as number | undefined;

  if (!orderId) {
    const [result] = await pool.execute(
      "INSERT INTO sales_orders (company_id, customer_id, status, total_amount, order_date, memo) VALUES (?, ?, 'DRAFT', ?, ?, ?)",
      [companyId, customerId, 50.0, today(), memo],
    );
    orderId = (result as any).insertId as number;
  }

  // Ensure receipt exists to have stock for confirmation/fulfillment
  const [stockRows] = await pool.execute(
    `SELECT 1 FROM inventory_movements WHERE company_id = ? AND item_id = ? AND warehouse_id = ? AND movement_type = 'RECEIPT' AND reference_type = 'SEED' LIMIT 1`,
    [companyId, itemId, warehouseId],
  );
  if ((stockRows as any[]).length === 0) {
    await pool.execute(
      "INSERT INTO inventory_movements (company_id, item_id, warehouse_id, movement_type, qty, reference_type, reference_id, movement_date) VALUES (?, ?, ?, 'RECEIPT', ?, 'SEED', NULL, ?)",
      [companyId, itemId, warehouseId, 50, today()],
    );
  }

  const [lineRows] = await pool.execute(
    "SELECT id FROM sales_order_lines WHERE order_id = ? LIMIT 1",
    [orderId],
  );
  if ((lineRows as any[]).length === 0) {
    // qty=5, price=10 => total=50
    await pool.execute(
      "INSERT INTO sales_order_lines (order_id, item_id, qty, price, line_total) VALUES (?, ?, ?, ?, ?)",
      [orderId, itemId, 5, 10, 50],
    );
  }
}

async function main() {
  const companyId = await upsertCompany();
  await ensureChartOfAccounts(companyId);
  await upsertAdmin(companyId);

  const warehouseId = await upsertWarehouse(companyId);
  const itemId = await upsertItem(companyId);
  const customerId = await upsertCustomer(companyId);
  await upsertSeedOrder(companyId, customerId, itemId, warehouseId);

  // eslint-disable-next-line no-console
  console.log("Demo seed completed.");
  // eslint-disable-next-line no-console
  console.log(`Login: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  // eslint-disable-next-line no-console
  console.log(`Company: ${companyId}`);
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});

