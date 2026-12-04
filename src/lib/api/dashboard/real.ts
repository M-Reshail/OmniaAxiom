import { backendFetch } from "../client";
import { DashboardKpiMetrics, DashboardKpiMetricsSchema } from "./schema";

export async function fetchDashboardMetricsReal(): Promise<DashboardKpiMetrics> {
  const data = await backendFetch<any>("/api/v1/dashboard/metrics");
  return DashboardKpiMetricsSchema.parse(data);
}

