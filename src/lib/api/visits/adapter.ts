import { VisitItem, UIVisitItem } from "./schema";
import { SourceStatus } from "../client";

export function adaptVisitItem(raw: VisitItem, source: SourceStatus): UIVisitItem {
  return {
    ...raw,
    source,
  };
}

