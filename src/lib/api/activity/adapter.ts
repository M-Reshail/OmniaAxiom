import { ActivityLogItem, UIActivityItem } from "./schema";
import { SourceStatus } from "../client";

export function adaptActivityItem(raw: ActivityLogItem, source: SourceStatus): UIActivityItem {
  return {
    ...raw,
    source,
  };
}

