export type DocumentDto = {
    id: number;
    companyId: number;
    entityType: string;
    entityId: number;
    title: string;
    createdAt: string;
};
export type DocumentVersionDto = {
    id: number;
    documentId: number;
    versionNo: number;
    fileUrl: string;
    fileName: string | null;
    mimeType: string | null;
    comment: string | null;
    createdAt: string;
};
//# sourceMappingURL=dms.types.d.ts.map