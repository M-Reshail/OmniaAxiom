import { UICalendarConfig } from "./schema";
import { SourceStatus } from "../client";

export function adaptCalendarConfig(
  raw: Partial<UICalendarConfig>,
  source: SourceStatus
): UICalendarConfig {
  return {
    isConnected: raw.isConnected ?? false,
    provider: raw.provider ?? "google",
    calendarEmail: raw.calendarEmail,
    autoSyncVisits: raw.autoSyncVisits ?? true,
    source,
  };
}

