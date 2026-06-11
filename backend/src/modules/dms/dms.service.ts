import { z } from "zod";

import { dmsRepository } from "./dms.repository";
import type { DocumentDto, DocumentVersionDto } from "./dms.types";

const listSchema = z.object({
  entityType: z.string().min(2).max(50),
  entityId: z.coerce.number().int().positive(),
});

const createSchema = z.object({
  entityType: z.string().min(2).max(50),
  entityId: z.coerce.number().int().positive(),
  title: z.string().min(2).max(200),
  fileUrl: z.string().min(5).max(500),
  fileName: z.string().max(200).optional(),
  mimeType: z.string().max(100).optional(),
  comment: z.string().max(255).optional(),
});

const newVersionSchema = createSchema
  .pick({ fileUrl: true, fileName: true, mimeType: true, comment: true })
  .extend({
    documentId: z.coerce.number().int().positive(),
  });

export const dmsService = {
  async listDocuments(companyId: number, input: unknown): Promise<DocumentDto[]> {
    const parsed = listSchema.parse(input);
    return dmsRepository.listDocuments(companyId, { entityType: parsed.entityType, entityId: parsed.entityId });
  },

  async createDocument(companyId: number, input: unknown): Promise<DocumentDto> {
    const parsed = createSchema.parse(input);
    return dmsRepository.createDocumentWithVersion({
      companyId,
      entityType: parsed.entityType,
      entityId: parsed.entityId,
      title: parsed.title,
      fileUrl: parsed.fileUrl,
      fileName: parsed.fileName ?? null,
      mimeType: parsed.mimeType ?? null,
      comment: parsed.comment ?? null,
    });
  },

  async listVersions(companyId: number, documentId: number): Promise<DocumentVersionDto[]> {
    return dmsRepository.listVersions(companyId, documentId);
  },

  async createVersion(companyId: number, documentId: number, input: unknown): Promise<void> {
    const parsed = newVersionSchema.parse({ ...(input as Record<string, unknown>), documentId });
    await dmsRepository.createNewVersion({
      companyId,
      documentId: parsed.documentId,
      fileUrl: parsed.fileUrl,
      fileName: parsed.fileName ?? null,
      mimeType: parsed.mimeType ?? null,
      comment: parsed.comment ?? null,
    });
  },
};

