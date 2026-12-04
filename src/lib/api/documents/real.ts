import { backendFetch } from "../client";
import { KnowledgeDocument, KnowledgeDocumentsListSchema, KnowledgeDocumentSchema } from "./schema";

export async function fetchDocumentsReal(): Promise<KnowledgeDocument[]> {
  const data = await backendFetch<any[]>("/api/v1/documents");
  return KnowledgeDocumentsListSchema.parse(data);
}

export async function toggleDocumentStatusReal(
  docId: string,
  newStatus: "active" | "retired"
): Promise<KnowledgeDocument> {
  const data = await backendFetch<any>(`/api/v1/documents/${docId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status: newStatus }),
  });
  return KnowledgeDocumentSchema.parse(data);
}

