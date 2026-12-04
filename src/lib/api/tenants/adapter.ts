import { TenantItem, UITenantItem } from "./schema";
import { SourceStatus } from "../client";

export function adaptTenantItem(raw: TenantItem, source: SourceStatus): UITenantItem {
  return {
    ...raw,
    source,
  };
}

