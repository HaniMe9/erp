import type { DocumentDto, DocumentVersionDto } from "./dms.types";
export declare const dmsRepository: {
    listDocuments(companyId: number, input: {
        entityType: string;
        entityId: number;
    }): Promise<DocumentDto[]>;
    createDocumentWithVersion(input: {
        companyId: number;
        entityType: string;
        entityId: number;
        title: string;
        fileUrl: string;
        fileName?: string | null;
        mimeType?: string | null;
        comment?: string | null;
    }): Promise<DocumentDto>;
    listVersions(companyId: number, documentId: number): Promise<DocumentVersionDto[]>;
    createNewVersion(input: {
        companyId: number;
        documentId: number;
        fileUrl: string;
        fileName?: string | null;
        mimeType?: string | null;
        comment?: string | null;
    }): Promise<void>;
};
//# sourceMappingURL=dms.repository.d.ts.map