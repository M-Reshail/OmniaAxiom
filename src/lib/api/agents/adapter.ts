import { AIAgentItem, UIAgentItem } from "./schema";
import { SourceStatus } from "../client";

export function adaptAgentItem(raw: AIAgentItem, source: SourceStatus): UIAgentItem {
  return {
    ...raw,
    source,
  };
}

