"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dmsService = void 0;
const zod_1 = require("zod");
const dms_repository_1 = require("./dms.repository");
const listSchema = zod_1.z.object({
    entityType: zod_1.z.string().min(2).max(50),
    entityId: zod_1.z.coerce.number().int().positive(),
});
const createSchema = zod_1.z.object({
    entityType: zod_1.z.string().min(2).max(50),
    entityId: zod_1.z.coerce.number().int().positive(),
    title: zod_1.z.string().min(2).max(200),
    fileUrl: zod_1.z.string().min(5).max(500),
    fileName: zod_1.z.string().max(200).optional(),
    mimeType: zod_1.z.string().max(100).optional(),
    comment: zod_1.z.string().max(255).optional(),
});
const newVersionSchema = createSchema
    .pick({ fileUrl: true, fileName: true, mimeType: true, comment: true })
    .extend({
    documentId: zod_1.z.coerce.number().int().positive(),
});
exports.dmsService = {
    async listDocuments(companyId, input) {
        const parsed = listSchema.parse(input);
        return dms_repository_1.dmsRepository.listDocuments(companyId, { entityType: parsed.entityType, entityId: parsed.entityId });
    },
    async createDocument(companyId, input) {
        const parsed = createSchema.parse(input);
        return dms_repository_1.dmsRepository.createDocumentWithVersion({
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
    async listVersions(companyId, documentId) {
        return dms_repository_1.dmsRepository.listVersions(companyId, documentId);
    },
    async createVersion(companyId, documentId, input) {
        const parsed = newVersionSchema.parse({ ...input, documentId });
        await dms_repository_1.dmsRepository.createNewVersion({
            companyId,
            documentId: parsed.documentId,
            fileUrl: parsed.fileUrl,
            fileName: parsed.fileName ?? null,
            mimeType: parsed.mimeType ?? null,
            comment: parsed.comment ?? null,
        });
    },
};
//# sourceMappingURL=dms.service.js.map