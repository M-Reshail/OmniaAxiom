import { DashboardKpiMetrics, UIDashboardMetrics } from "./schema";
import { SourceStatus } from "../client";

export function adaptDashboardMetrics(
  raw: DashboardKpiMetrics,
  source: SourceStatus
): UIDashboardMetrics {
  return {
    ...raw,
    source,
  };
}

