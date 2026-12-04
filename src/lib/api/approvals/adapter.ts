import { ApprovalItem, UIApprovalItem } from "./schema";
import { SourceStatus } from "../client";

export function adaptApprovalItem(raw: ApprovalItem, source: SourceStatus): UIApprovalItem {
  return {
    ...raw,
    source,
  };
}

