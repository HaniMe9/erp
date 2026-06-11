import type { DocumentDto, DocumentVersionDto } from "./dms.types";
export declare const dmsService: {
    listDocuments(companyId: number, input: unknown): Promise<DocumentDto[]>;
    createDocument(companyId: number, input: unknown): Promise<DocumentDto>;
    listVersions(companyId: number, documentId: number): Promise<DocumentVersionDto[]>;
    createVersion(companyId: number, documentId: number, input: unknown): Promise<void>;
};
//# sourceMappingURL=dms.service.d.ts.map