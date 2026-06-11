import { pool } from "../../db/pool";

import type { DocumentDto, DocumentVersionDto } from "./dms.types";

export const dmsRepository = {
  async listDocuments(companyId: number, input: { entityType: string; entityId: number }): Promise<DocumentDto[]> {
    const [rows] = await pool.execute(
      `SELECT id, company_id, entity_type, entity_id, title, created_at
       FROM documents
       WHERE company_id = ? AND entity_type = ? AND entity_id = ?
       ORDER BY id DESC`,
      [companyId, input.entityType, input.entityId],
    );
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      companyId: r.company_id as number,
      entityType: r.entity_type as string,
      entityId: r.entity_id as number,
      title: r.title as string,
      createdAt: (r.created_at as Date).toISOString(),
    }));
  },

  async createDocumentWithVersion(input: {
    companyId: number;
    entityType: string;
    entityId: number;
    title: string;
    fileUrl: string;
    fileName?: string | null;
    mimeType?: string | null;
    comment?: string | null;
  }): Promise<DocumentDto> {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.execute(
        "INSERT INTO documents (company_id, entity_type, entity_id, title) VALUES (?, ?, ?, ?)",
        [input.companyId, input.entityType, input.entityId, input.title],
      );
      const documentId = (result as any).insertId as number;

      await conn.execute(
        `INSERT INTO document_versions
         (company_id, document_id, version_no, file_url, file_name, mime_type, comment)
         VALUES (?, ?, 1, ?, ?, ?, ?)`,
        [input.companyId, documentId, input.fileUrl, input.fileName ?? null, input.mimeType ?? null, input.comment ?? null],
      );

      await conn.commit();
      const docs = await this.listDocuments(input.companyId, { entityType: input.entityType, entityId: input.entityId });
      const created = docs.find((d) => d.id === documentId);
      if (!created) throw new Error("Document not found after create");
      return created;
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },

  async listVersions(companyId: number, documentId: number): Promise<DocumentVersionDto[]> {
    const [rows] = await pool.execute(
      `SELECT id, company_id, document_id, version_no, file_url, file_name, mime_type, comment, created_at
       FROM document_versions
       WHERE company_id = ? AND document_id = ?
       ORDER BY version_no ASC`,
      [companyId, documentId],
    );
    return (rows as any[]).map((r) => ({
      id: r.id as number,
      documentId: r.document_id as number,
      versionNo: r.version_no as number,
      fileUrl: r.file_url as string,
      fileName: r.file_name as string | null,
      mimeType: r.mime_type as string | null,
      comment: r.comment as string | null,
      createdAt: (r.created_at as Date).toISOString(),
    }));
  },

  async createNewVersion(input: {
    companyId: number;
    documentId: number;
    fileUrl: string;
    fileName?: string | null;
    mimeType?: string | null;
    comment?: string | null;
  }): Promise<void> {
    const [rows] = await pool.execute(
      "SELECT COALESCE(MAX(version_no), 0) as max_version FROM document_versions WHERE company_id = ? AND document_id = ?",
      [input.companyId, input.documentId],
    );
    const maxVersion = Number((rows as any[])[0]?.max_version ?? 0);
    const nextVersion = maxVersion + 1;

    await pool.execute(
      `INSERT INTO document_versions
       (company_id, document_id, version_no, file_url, file_name, mime_type, comment)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [input.companyId, input.documentId, nextVersion, input.fileUrl, input.fileName ?? null, input.mimeType ?? null, input.comment ?? null],
    );
  },
};

