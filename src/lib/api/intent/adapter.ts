import { ExtractionData, UIExtractionResult } from "./schema";
import { SourceStatus } from "../client";

export function adaptExtractionResult(
  raw: ExtractionData,
  source: SourceStatus
): UIExtractionResult {
  return {
    ...raw,
    source,
  };
}

