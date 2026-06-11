"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.financeRepository = void 0;
const pool_1 = require("../../db/pool");
exports.financeRepository = {
    async listChartOfAccounts(companyId) {
        const [rows] = await pool_1.pool.execute("SELECT id, company_id, code, name, type FROM chart_of_accounts WHERE company_id = ? ORDER BY code ASC", [companyId]);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            code: r.code,
            name: r.name,
            type: r.type,
        }));
    },
    async getChartOfAccount(companyId, id) {
        const [rows] = await pool_1.pool.execute("SELECT id, company_id, code, name, type FROM chart_of_accounts WHERE company_id = ? AND id = ? LIMIT 1", [companyId, id]);
        const r = rows[0];
        if (!r)
            return null;
        return { id: r.id, companyId: r.company_id, code: r.code, name: r.name, type: r.type };
    },
    async createChartOfAccount(input) {
        const [result] = await pool_1.pool.execute("INSERT INTO chart_of_accounts (company_id, code, name, type) VALUES (?, ?, ?, ?)", [input.companyId, input.code, input.name, input.type]);
        const id = result.insertId;
        return { id, companyId: input.companyId, code: input.code, name: input.name, type: input.type };
    },
    async updateChartOfAccount(input) {
        await pool_1.pool.execute("UPDATE chart_of_accounts SET code = ?, name = ?, type = ? WHERE company_id = ? AND id = ?", [input.code, input.name, input.type, input.companyId, input.id]);
    },
    async deleteChartOfAccount(companyId, id) {
        await pool_1.pool.execute("DELETE FROM chart_of_accounts WHERE company_id = ? AND id = ?", [companyId, id]);
    },
    async listJournalEntries(input) {
        const { companyId, from, to } = input;
        const limit = input.limit ?? 50;
        const where = ["e.company_id = ?"];
        const params = [companyId];
        if (from) {
            where.push("e.date >= ?");
            params.push(from);
        }
        if (to) {
            where.push("e.date <= ?");
            params.push(to);
        }
        const sql = `
      SELECT e.id, e.company_id, e.date, e.reference, e.memo
      FROM journal_entries e
      WHERE ${where.join(" AND ")}
      ORDER BY e.date DESC, e.id DESC
      LIMIT ?
    `;
        params.push(limit);
        const [rows] = await pool_1.pool.execute(sql, params);
        const entries = rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            date: r.date.toISOString().slice(0, 10),
            reference: r.reference,
            memo: r.memo,
            lines: [],
        }));
        // Fetch lines in bulk for the selected entries
        const entryIds = entries.map((e) => e.id);
        if (entryIds.length === 0)
            return entries;
        const placeholders = entryIds.map(() => "?").join(",");
        const [lineRows] = await pool_1.pool.execute(`SELECT l.id, l.journal_entry_id, l.account_id, l.debit, l.credit
       FROM journal_lines l
       WHERE l.journal_entry_id IN (${placeholders})
       ORDER BY l.id ASC`, entryIds);
        const linesByEntry = new Map();
        for (const r of lineRows) {
            const line = {
                id: r.id,
                accountId: r.account_id,
                debit: Number(r.debit),
                credit: Number(r.credit),
            };
            const arr = linesByEntry.get(r.journal_entry_id) ?? [];
            arr.push(line);
            linesByEntry.set(r.journal_entry_id, arr);
        }
        return entries.map((e) => ({ ...e, lines: linesByEntry.get(e.id) ?? [] }));
    },
    async createJournalEntry(input) {
        const conn = await pool_1.pool.getConnection();
        try {
            await conn.beginTransaction();
            const [entryResult] = await conn.execute("INSERT INTO journal_entries (company_id, date, reference, memo) VALUES (?, ?, ?, ?)", [input.companyId, input.date, input.reference ?? null, input.memo ?? null]);
            const journalEntryId = entryResult.insertId;
            // Insert lines
            for (const line of input.lines) {
                await conn.execute("INSERT INTO journal_lines (journal_entry_id, account_id, debit, credit) VALUES (?, ?, ?, ?)", [journalEntryId, line.accountId, line.debit, line.credit]);
            }
            await conn.commit();
            // Return entry with lines
            const [lineRows] = await pool_1.pool.execute("SELECT id, journal_entry_id, account_id, debit, credit FROM journal_lines WHERE journal_entry_id = ? ORDER BY id ASC", [journalEntryId]);
            const lines = lineRows.map((r) => ({
                id: r.id,
                accountId: r.account_id,
                debit: Number(r.debit),
                credit: Number(r.credit),
            }));
            return {
                id: journalEntryId,
                companyId: input.companyId,
                date: input.date,
                reference: input.reference ?? null,
                memo: input.memo ?? null,
                lines,
            };
        }
        catch (e) {
            await conn.rollback();
            throw e;
        }
        finally {
            conn.release();
        }
    },
    async trialBalance(input) {
        const { companyId, from, to } = input;
        const [rows] = await pool_1.pool.execute(`SELECT 
        a.id as accountId,
        a.code,
        a.name,
        a.type,
        COALESCE(s.debitTotal, 0) as debitTotal,
        COALESCE(s.creditTotal, 0) as creditTotal
      FROM chart_of_accounts a
      LEFT JOIN (
        SELECT l.account_id,
               SUM(l.debit) as debitTotal,
               SUM(l.credit) as creditTotal
        FROM journal_lines l
        JOIN journal_entries e ON e.id = l.journal_entry_id
        WHERE e.company_id = ?
          AND e.date >= ?
          AND e.date <= ?
        GROUP BY l.account_id
      ) s ON s.account_id = a.id
      WHERE a.company_id = ?
      ORDER BY a.code ASC
      `, [companyId, from, to, companyId]);
        return {
            from,
            to,
            rows: rows.map((r) => ({
                accountId: r.accountId,
                code: r.code,
                name: r.name,
                type: r.type,
                debitTotal: Number(r.debitTotal),
                creditTotal: Number(r.creditTotal),
            })),
        };
    },
    async pnl(input) {
        const { companyId, from, to } = input;
        const [rows] = await pool_1.pool.execute(`SELECT
        SUM(CASE WHEN a.type = 'REVENUE' THEN (COALESCE(s.creditTotal,0) - COALESCE(s.debitTotal,0)) ELSE 0 END) as revenueTotal,
        SUM(CASE WHEN a.type = 'EXPENSE' THEN (COALESCE(s.debitTotal,0) - COALESCE(s.creditTotal,0)) ELSE 0 END) as expenseTotal
       FROM chart_of_accounts a
       LEFT JOIN (
         SELECT l.account_id,
                SUM(l.debit) as debitTotal,
                SUM(l.credit) as creditTotal
         FROM journal_lines l
         JOIN journal_entries e ON e.id = l.journal_entry_id
         WHERE e.company_id = ?
           AND e.date >= ?
           AND e.date <= ?
         GROUP BY l.account_id
       ) s ON s.account_id = a.id
       WHERE a.company_id = ?
      `, [companyId, from, to, companyId]);
        const r = rows[0];
        const revenueTotal = Number(r?.revenueTotal ?? 0);
        const expenseTotal = Number(r?.expenseTotal ?? 0);
        return {
            from,
            to,
            revenueTotal,
            expenseTotal,
            netProfit: revenueTotal - expenseTotal,
        };
    },
};
//# sourceMappingURL=finance.repository.js.map