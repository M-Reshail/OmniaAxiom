import { KnowledgeDocument, UIDocumentItem } from "./schema";
import { SourceStatus } from "../client";

export function adaptDocumentItem(raw: KnowledgeDocument, source: SourceStatus): UIDocumentItem {
  return {
    ...raw,
    source,
  };
}

