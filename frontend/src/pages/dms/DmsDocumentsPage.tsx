import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "../../lib/api";
import { selectValueForIds } from "../../lib/selectValue";
import { useAuth } from "../../auth/useAuth";

type DocumentDto = {
  id: number;
  entityType: string;
  entityId: number;
  title: string;
  createdAt: string;
};

type DocumentVersionDto = {
  id: number;
  documentId: number;
  versionNo: number;
  fileUrl: string;
  fileName: string | null;
  mimeType: string | null;
  comment: string | null;
  createdAt: string;
};

export function DmsDocumentsPage() {
  const { accessToken } = useAuth();

  const [entityType, setEntityType] = useState<string>("SALES_ORDER");
  const [entityId, setEntityId] = useState<string>("");

  const [title, setTitle] = useState<string>("");
  const [fileUrl, setFileUrl] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [mimeType, setMimeType] = useState<string>("");
  const [comment, setComment] = useState<string>("");

  const [docs, setDocs] = useState<DocumentDto[]>([]);
  const [versions, setVersions] = useState<DocumentVersionDto[]>([]);
  const [selectedDocumentId, setSelectedDocumentId] = useState<number | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadDocs = async () => {
    if (!accessToken) return;
    const eid = entityId ? Number(entityId) : NaN;
    if (!entityType || !Number.isFinite(eid)) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<DocumentDto[]>(
        `/api/v1/dms/documents?entityType=${encodeURIComponent(entityType)}&entityId=${encodeURIComponent(
          String(eid),
        )}`,
        { method: "GET", token: accessToken },
      );
      setDocs(data);
      setSelectedDocumentId(data[0]?.id ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load documents");
    } finally {
      setLoading(false);
    }
  };

  const loadVersions = async (documentId: number) => {
    if (!accessToken) return;
    setError(null);
    try {
      const data = await apiFetch<DocumentVersionDto[]>(`/api/v1/dms/documents/${documentId}/versions`, {
        method: "GET",
        token: accessToken,
      });
      setVersions(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load versions");
    }
  };

  useEffect(() => {
    if (!accessToken) return;
    if (!entityId) return;
    loadDocs().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;
    if (!selectedDocumentId) return;
    loadVersions(selectedDocumentId).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDocumentId, accessToken]);

  const documentIds = useMemo(() => docs.map((d) => d.id), [docs]);

  const createDocument = async () => {
    if (!accessToken) return;
    const eid = entityId ? Number(entityId) : NaN;
    if (!Number.isFinite(eid)) return;
    setError(null);
    setLoading(true);
    try {
      const created = await apiFetch<any>("/api/v1/dms/documents", {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          entityType,
          entityId: eid,
          title,
          fileUrl,
          fileName: fileName || undefined,
          mimeType: mimeType || undefined,
          comment: comment || undefined,
        }),
      });
      setTitle("");
      setFileUrl("");
      setFileName("");
      setMimeType("");
      setComment("");
      await loadDocs();
      setSelectedDocumentId(created.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create document failed");
    } finally {
      setLoading(false);
    }
  };

  const createVersion = async () => {
    if (!accessToken) return;
    if (!selectedDocumentId) return;
    setError(null);
    setLoading(true);
    try {
      await apiFetch<any>(`/api/v1/dms/documents/${selectedDocumentId}/versions`, {
        method: "POST",
        token: accessToken,
        body: JSON.stringify({
          fileUrl,
          fileName: fileName || undefined,
          mimeType: mimeType || undefined,
          comment: comment || undefined,
        }),
      });
      setFileUrl("");
      setFileName("");
      setMimeType("");
      setComment("");
      await loadVersions(selectedDocumentId);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create version failed");
    } finally {
      setLoading(false);
    }
  };

  const canCreate = useMemo(() => {
    const eid = entityId ? Number(entityId) : NaN;
    return Boolean(accessToken && entityType && Number.isFinite(eid) && title && fileUrl);
  }, [accessToken, entityType, entityId, title, fileUrl]);

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>DMS Documents</h1>
      {error ? <p style={{ color: "red" }}>{error}</p> : null}
      {loading ? <p>Loading...</p> : null}

      <h3>Load by entity</h3>
      <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 8, alignItems: "center" }}>
        <label>Entity Type</label>
        <input value={entityType} onChange={(e) => setEntityType(e.target.value)} />
        <label>Entity ID</label>
        <input value={entityId} onChange={(e) => setEntityId(e.target.value)} />
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={loadDocs} disabled={!entityId || !entityType}>
          Load documents
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Documents</h3>
      {docs.length === 0 ? (
        <p>No documents.</p>
      ) : (
        <select
          value={selectValueForIds(selectedDocumentId, documentIds)}
          onChange={(e) => setSelectedDocumentId(e.target.value ? Number(e.target.value) : null)}
        >
          {docs.map((d) => (
            <option key={d.id} value={d.id}>
              {d.title} (v?) - {d.id}
            </option>
          ))}
        </select>
      )}

      <h3 style={{ marginTop: 24 }}>Create document</h3>
      <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 8, alignItems: "center" }}>
        <label>Title</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
        <label>File URL</label>
        <input value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} />
        <label>File Name</label>
        <input value={fileName} onChange={(e) => setFileName(e.target.value)} />
        <label>Mime Type</label>
        <input value={mimeType} onChange={(e) => setMimeType(e.target.value)} />
        <label>Comment</label>
        <input value={comment} onChange={(e) => setComment(e.target.value)} />
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={createDocument} disabled={!canCreate || loading}>
          Create document
        </button>
      </div>

      <h3 style={{ marginTop: 24 }}>Versions</h3>
      {selectedDocumentId == null ? (
        <p>Select a document to view versions.</p>
      ) : versions.length === 0 ? (
        <p>No versions.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Version</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>File</th>
              <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>Comment</th>
            </tr>
          </thead>
          <tbody>
            {versions.map((v) => (
              <tr key={v.id}>
                <td style={{ padding: "6px 0" }}>#{v.versionNo}</td>
                <td style={{ padding: "6px 0" }}>{v.fileName ?? v.fileUrl}</td>
                <td style={{ padding: "6px 0" }}>{v.comment ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h3 style={{ marginTop: 24 }}>Add new version</h3>
      <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 8, alignItems: "center" }}>
        <label>File URL</label>
        <input value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} />
        <label>File Name</label>
        <input value={fileName} onChange={(e) => setFileName(e.target.value)} />
        <label>Mime Type</label>
        <input value={mimeType} onChange={(e) => setMimeType(e.target.value)} />
        <label>Comment</label>
        <input value={comment} onChange={(e) => setComment(e.target.value)} />
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={createVersion} disabled={!selectedDocumentId || !fileUrl || loading}>
          Add version
        </button>
      </div>
    </div>
  );
}

