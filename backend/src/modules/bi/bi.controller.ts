import type { Request, Response } from "express";

import { pool } from "../../db/pool";

export const biController = {
  async kpis(req: Request, res: Response) {
    const companyId = req.user?.companyId;
    if (!companyId) return res.status(401).json({ success: false, error: { message: "Unauthorized" } });

    const [projectsRow] = await pool.execute("SELECT COUNT(*) as cnt FROM projects WHERE company_id = ?", [companyId]);
    const projectsCount = Number((projectsRow as any[])[0]?.cnt ?? 0);

    const [usersRow] = await pool.execute("SELECT COUNT(*) as cnt FROM users WHERE company_id = ?", [companyId]);
    const usersCount = Number((usersRow as any[])[0]?.cnt ?? 0);

    const [posRow] = await pool.execute(
      "SELECT COUNT(*) as cnt FROM purchase_orders WHERE company_id = ? AND status <> 'INVOICED'",
      [companyId],
    );
    const openPurchaseOrders = Number((posRow as any[])[0]?.cnt ?? 0);

    const [assetsRow] = await pool.execute("SELECT COUNT(*) as cnt FROM assets WHERE company_id = ?", [companyId]);
    const assetsCount = Number((assetsRow as any[])[0]?.cnt ?? 0);

    const [approvalsRow] = await pool.execute(
      "SELECT COUNT(*) as cnt FROM approvals WHERE company_id = ? AND status = 'PENDING'",
      [companyId],
    );
    const pendingApprovals = Number((approvalsRow as any[])[0]?.cnt ?? 0);

    const [lowStockRow] = await pool.execute(
      `SELECT COUNT(*) as cnt
       FROM (
         SELECT rr.id,
                COALESCE(SUM(m.qty), 0) as currentStock
         FROM reorder_rules rr
         LEFT JOIN inventory_movements m
           ON m.company_id = rr.company_id
          AND m.item_id = rr.item_id
          AND m.warehouse_id = rr.warehouse_id
         WHERE rr.company_id = ?
         GROUP BY rr.id
       ) x
       JOIN reorder_rules rr2 ON rr2.id = x.id
       WHERE x.currentStock < rr2.reorder_level_qty`,
      [companyId],
    );
    const lowStockRecommendationsCount = Number((lowStockRow as any[])[0]?.cnt ?? 0);

    const [salesOrdersRow] = await pool.execute("SELECT COUNT(*) as cnt FROM sales_orders WHERE company_id = ?", [companyId]);
    const salesOrdersCount = Number((salesOrdersRow as any[])[0]?.cnt ?? 0);

    const [employeesRow] = await pool.execute("SELECT COUNT(*) as cnt FROM employees WHERE company_id = ?", [companyId]);
    const employeesCount = Number((employeesRow as any[])[0]?.cnt ?? 0);

    return res.json({
      success: true,
      data: {
        projectsCount,
        usersCount,
        openPurchaseOrders,
        assetsCount,
        pendingApprovals,
        lowStockRecommendationsCount,
        salesOrdersCount,
        employeesCount,
      },
    });
  },
};

