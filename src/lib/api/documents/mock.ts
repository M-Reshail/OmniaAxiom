import { KnowledgeDocument } from "./schema";

const MOCK_DOCS_DATA: KnowledgeDocument[] = [
  {
    id: "doc-01",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    title: "DHA Phase 5 & 6 Construction Bylaws 2026",
    filename: "DHA_Bylaws_2026.pdf",
    file_size_kb: 4200,
    category: "Project Bylaws",
    chunk_count: 142,
    status: "active",
    uploaded_at: "2026-02-10T12:00:00Z",
  },
  {
    id: "doc-02",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    title: "Commercial Transfer Fees & Stamp Duty Schedule",
    filename: "Transfer_Fees_Schedule.pdf",
    file_size_kb: 1850,
    category: "Pricing",
    chunk_count: 58,
    status: "active",
    uploaded_at: "2026-03-01T09:30:00Z",
  },
  {
    id: "doc-03",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    title: "Old Token Agreement Template (Superseded)",
    filename: "Old_Agreement_2024.docx",
    file_size_kb: 920,
    category: "Legal",
    chunk_count: 24,
    status: "retired",
    uploaded_at: "2026-01-15T15:00:00Z",
  },
];

let inMemoryDocs = [...MOCK_DOCS_DATA];

export async function fetchDocumentsMock(): Promise<KnowledgeDocument[]> {
  return inMemoryDocs;
}

export async function toggleDocumentStatusMock(
  docId: string,
  newStatus: "active" | "retired"
): Promise<KnowledgeDocument> {
  const idx = inMemoryDocs.findIndex((d) => d.id === docId);
  if (idx === -1) throw new Error(`Document ${docId} not found`);
  inMemoryDocs[idx] = { ...inMemoryDocs[idx], status: newStatus };
  return inMemoryDocs[idx];
}

