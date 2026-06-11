"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dmsRepository = void 0;
const pool_1 = require("../../db/pool");
exports.dmsRepository = {
    async listDocuments(companyId, input) {
        const [rows] = await pool_1.pool.execute(`SELECT id, company_id, entity_type, entity_id, title, created_at
       FROM documents
       WHERE company_id = ? AND entity_type = ? AND entity_id = ?
       ORDER BY id DESC`, [companyId, input.entityType, input.entityId]);
        return rows.map((r) => ({
            id: r.id,
            companyId: r.company_id,
            entityType: r.entity_type,
            entityId: r.entity_id,
            title: r.title,
            createdAt: r.created_at.toISOString(),
        }));
    },
    async createDocumentWithVersion(input) {
        const conn = await pool_1.pool.getConnection();
        try {
            await conn.beginTransaction();
            const [result] = await conn.execute("INSERT INTO documents (company_id, entity_type, entity_id, title) VALUES (?, ?, ?, ?)", [input.companyId, input.entityType, input.entityId, input.title]);
            const documentId = result.insertId;
            await conn.execute(`INSERT INTO document_versions
         (company_id, document_id, version_no, file_url, file_name, mime_type, comment)
         VALUES (?, ?, 1, ?, ?, ?, ?)`, [input.companyId, documentId, input.fileUrl, input.fileName ?? null, input.mimeType ?? null, input.comment ?? null]);
            await conn.commit();
            const docs = await this.listDocuments(input.companyId, { entityType: input.entityType, entityId: input.entityId });
            const created = docs.find((d) => d.id === documentId);
            if (!created)
                throw new Error("Document not found after create");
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
    async listVersions(companyId, documentId) {
        const [rows] = await pool_1.pool.execute(`SELECT id, company_id, document_id, version_no, file_url, file_name, mime_type, comment, created_at
       FROM document_versions
       WHERE company_id = ? AND document_id = ?
       ORDER BY version_no ASC`, [companyId, documentId]);
        return rows.map((r) => ({
            id: r.id,
            documentId: r.document_id,
            versionNo: r.version_no,
            fileUrl: r.file_url,
            fileName: r.file_name,
            mimeType: r.mime_type,
            comment: r.comment,
            createdAt: r.created_at.toISOString(),
        }));
    },
    async createNewVersion(input) {
        const [rows] = await pool_1.pool.execute("SELECT COALESCE(MAX(version_no), 0) as max_version FROM document_versions WHERE company_id = ? AND document_id = ?", [input.companyId, input.documentId]);
        const maxVersion = Number(rows[0]?.max_version ?? 0);
        const nextVersion = maxVersion + 1;
        await pool_1.pool.execute(`INSERT INTO document_versions
       (company_id, document_id, version_no, file_url, file_name, mime_type, comment)
       VALUES (?, ?, ?, ?, ?, ?, ?)`, [input.companyId, input.documentId, nextVersion, input.fileUrl, input.fileName ?? null, input.mimeType ?? null, input.comment ?? null]);
    },
};
//# sourceMappingURL=dms.repository.js.map