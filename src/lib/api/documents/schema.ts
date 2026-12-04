import { z } from "zod";

export const KnowledgeDocumentSchema = z.object({
  id: z.string(),
  tenant_id: z.string(),
  title: z.string(),
  filename: z.string(),
  file_size_kb: z.number().default(0),
  category: z.enum(["Legal", "Pricing", "Project Bylaws", "FAQs", "General"]),
  chunk_count: z.number().default(0),
  status: z.enum(["active", "indexing", "retired"]).default("active"),
  uploaded_at: z.string(),
});

export const KnowledgeDocumentsListSchema = z.array(KnowledgeDocumentSchema);

export type KnowledgeDocument = z.infer<typeof KnowledgeDocumentSchema>;

export interface UIDocumentItem extends KnowledgeDocument {
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}

