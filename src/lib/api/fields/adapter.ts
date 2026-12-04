import { FieldDefinitionResponse, UIFieldDefinition } from "./schema";
import { SourceStatus } from "../client";

export function adaptFieldDefinition(
  raw: FieldDefinitionResponse,
  source: SourceStatus
): UIFieldDefinition {
  return {
    ...raw,
    source,
  };
}

