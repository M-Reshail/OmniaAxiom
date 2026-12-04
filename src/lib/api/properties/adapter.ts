import { PropertyResponse, UIPropertyItem } from "./schema";
import { SourceStatus } from "../client";

export function adaptPropertyItem(
  raw: PropertyResponse,
  source: SourceStatus
): UIPropertyItem {
  return {
    ...raw,
    source,
  };
}

