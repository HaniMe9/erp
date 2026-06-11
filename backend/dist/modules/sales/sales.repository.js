"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.salesRepository = void 0;
const pool_1 = require("../../db/pool");
exports.salesRepository = {
    async listLeads(companyId) {
        const [rows] = await pool_1.pool.execute("SELECT id, company_id, name, email, phone, status, source FROM leads WHERE company_id = ? ORDER BY id DESC", [companyId]);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            name: r.name,
            email: r.email,
            phone: r.phone,
            status: r.status,
            source: r.source,
        }));
    },
    async getLead(companyId, id) {
        const [rows] = await pool_1.pool.execute("SELECT id, company_id, name, email, phone, status, source FROM leads WHERE company_id = ? AND id = ? LIMIT 1", [companyId, id]);
        const r = rows[0];
        if (!r)
            return null;
        return {
            id: r.id,
            companyId: r.company_id,
            name: r.name,
            email: r.email,
            phone: r.phone,
            status: r.status,
            source: r.source,
        };
    },
    async createLead(companyId, input) {
        const [result] = await pool_1.pool.execute("INSERT INTO leads (company_id, name, email, phone, source) VALUES (?, ?, ?, ?, ?)", [companyId, input.name, input.email ?? null, input.phone ?? null, input.source ?? null]);
        const id = result.insertId;
        const lead = await this.getLead(companyId, id);
        if (!lead)
            throw new Error("Lead not found after create");
        return lead;
    },
    async convertLeadToCustomer(companyId, leadId) {
        const conn = await pool_1.pool.getConnection();
        try {
            await conn.beginTransaction();
            const [leadRows] = await conn.execute("SELECT id, company_id, name, email, phone, status, source FROM leads WHERE company_id = ? AND id = ? LIMIT 1 FOR UPDATE", [companyId, leadId]);
            const lead = leadRows[0];
            if (!lead)
                throw new Error("Lead not found");
            if (lead.status === "CONVERTED")
                throw new Error("Lead already converted");
            const [custResult] = await conn.execute("INSERT INTO customers (company_id, name, email, phone) VALUES (?, ?, ?, ?)", [companyId, lead.name, lead.email ?? null, lead.phone ?? null]);
            const customerId = custResult.insertId;
            await conn.execute("UPDATE leads SET status = 'CONVERTED' WHERE company_id = ? AND id = ?", [companyId, leadId]);
            await conn.commit();
            const customerRows = await pool_1.pool.execute("SELECT id, company_id, name, email, phone FROM customers WHERE company_id = ? AND id = ? LIMIT 1", [companyId, customerId]);
            const c = customerRows[0][0];
            const customer = {
                id: c.id,
                companyId: c.company_id,
                name: c.name,
                email: c.email,
                phone: c.phone,
            };
            const updatedLead = await this.getLead(companyId, leadId);
            if (!updatedLead)
                throw new Error("Lead missing after update");
            return { lead: updatedLead, customer };
        }
        catch (e) {
            await conn.rollback();
            throw e;
        }
        finally {
            conn.release();
        }
    },
    async listCustomers(companyId) {
        const [rows] = await pool_1.pool.execute("SELECT id, company_id, name, email, phone FROM customers WHERE company_id = ? ORDER BY id DESC", [companyId]);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            name: r.name,
            email: r.email,
            phone: r.phone,
        }));
    },
    async getCustomer(companyId, id) {
        const [rows] = await pool_1.pool.execute("SELECT id, company_id, name, email, phone FROM customers WHERE company_id = ? AND id = ? LIMIT 1", [companyId, id]);
        const r = rows[0];
        if (!r)
            return null;
        return { id: r.id, companyId: r.company_id, name: r.name, email: r.email, phone: r.phone };
    },
    async getSalesOrder(companyId, orderId) {
        const [rows] = await pool_1.pool.execute(`SELECT so.id, so.company_id, so.customer_id, so.status, so.total_amount, so.order_date, so.memo, c.name as customer_name
       FROM sales_orders so
       JOIN customers c ON c.id = so.customer_id
       WHERE so.company_id = ? AND so.id = ? LIMIT 1`, [companyId, orderId]);
        const header = rows[0];
        if (!header)
            return null;
        const [lineRows] = await pool_1.pool.execute(`SELECT sol.id, sol.order_id, sol.item_id, i.sku as item_sku, sol.qty, sol.price, sol.line_total
       FROM sales_order_lines sol
       JOIN items i ON i.id = sol.item_id
       WHERE sol.order_id = ?
       ORDER BY sol.id ASC`, [orderId]);
        const lines = lineRows.map((r) => ({
            id: r.id,
            orderId: r.order_id,
            itemId: r.item_id,
            itemSku: r.item_sku,
            qty: Number(r.qty),
            price: Number(r.price),
            lineTotal: Number(r.line_total),
        }));
        return {
            id: header.id,
            companyId: header.company_id,
            customerId: header.customer_id,
            customerName: header.customer_name,
            status: header.status,
            totalAmount: Number(header.total_amount),
            orderDate: header.order_date.toISOString().slice(0, 10),
            memo: header.memo,
            lines,
        };
    },
    async listSalesOrders(companyId, input) {
        const limit = input.limit ?? 50;
        const [rows] = await pool_1.pool.execute(`SELECT so.id, so.company_id, so.customer_id, so.status, so.total_amount, so.order_date, so.memo, c.name as customer_name
       FROM sales_orders so
       JOIN customers c ON c.id = so.customer_id
       WHERE so.company_id = ?
       ORDER BY so.id DESC
       LIMIT ?`, [companyId, limit]);
        const orders = rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            customerId: r.customer_id,
            customerName: r.customer_name,
            status: r.status,
            totalAmount: Number(r.total_amount),
            orderDate: r.order_date.toISOString().slice(0, 10),
            memo: r.memo,
            lines: [],
        }));
        const ids = orders.map((o) => o.id);
        if (ids.length === 0)
            return orders;
        const placeholders = ids.map(() => "?").join(",");
        const [lineRows] = await pool_1.pool.execute(`SELECT sol.id, sol.order_id, sol.item_id, i.sku as item_sku, sol.qty, sol.price, sol.line_total
       FROM sales_order_lines sol
       JOIN items i ON i.id = sol.item_id
       WHERE sol.order_id IN (${placeholders})
       ORDER BY sol.id ASC`, ids);
        const linesByOrder = new Map();
        for (const r of lineRows) {
            const line = {
                id: r.id,
                orderId: r.order_id,
                itemId: r.item_id,
                itemSku: r.item_sku,
                qty: Number(r.qty),
                price: Number(r.price),
                lineTotal: Number(r.line_total),
            };
            const arr = linesByOrder.get(r.order_id) ?? [];
            arr.push(line);
            linesByOrder.set(r.order_id, arr);
        }
        return orders.map((o) => ({ ...o, lines: linesByOrder.get(o.id) ?? [] }));
    },
    async createSalesOrder(input) {
        const conn = await pool_1.pool.getConnection();
        try {
            await conn.beginTransaction();
            const totalAmount = input.lines.reduce((sum, l) => sum + l.qty * l.price, 0);
            const [orderResult] = await conn.execute("INSERT INTO sales_orders (company_id, customer_id, status, total_amount, order_date, memo) VALUES (?, ?, 'DRAFT', ?, ?, ?)", [input.companyId, input.customerId, totalAmount, input.orderDate, input.memo ?? null]);
            const orderId = orderResult.insertId;
            for (const line of input.lines) {
                const lineTotal = line.qty * line.price;
                await conn.execute("INSERT INTO sales_order_lines (order_id, item_id, qty, price, line_total) VALUES (?, ?, ?, ?, ?)", [orderId, line.itemId, line.qty, line.price, lineTotal]);
            }
            await conn.commit();
            const created = await this.getSalesOrder(input.companyId, orderId);
            if (!created)
                throw new Error("Sales order not found after create");
            return created;
        }
        catch (e) {
            await conn.rollback();
            throw e;
        }
        finally {
            conn.release();
        }
    },
    async updateSalesOrderStatus(companyId, orderId, nextStatus) {
        const order = await this.getSalesOrder(companyId, orderId);
        if (!order)
            throw new Error("Sales order not found");
        const allowed = {
            DRAFT: ["CONFIRMED"],
            CONFIRMED: ["FULFILLED"],
            FULFILLED: ["INVOICED"],
            INVOICED: [],
        };
        if (!allowed[order.status].includes(nextStatus)) {
            throw new Error(`Invalid status transition: ${order.status} -> ${nextStatus}`);
        }
        await pool_1.pool.execute("UPDATE sales_orders SET status = ? WHERE company_id = ? AND id = ?", [nextStatus, companyId, orderId]);
        const updated = await this.getSalesOrder(companyId, orderId);
        if (!updated)
            throw new Error("Sales order not found after status update");
        return updated;
    },
};
//# sourceMappingURL=sales.repository.js.map