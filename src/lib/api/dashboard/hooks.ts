"use client";

import { useQuery } from "@tanstack/react-query";
import { isMockEnabled, SourceStatus } from "../client";
import { fetchDashboardMetricsReal } from "./real";
import { fetchDashboardMetricsMock } from "./mock";
import { adaptDashboardMetrics } from "./adapter";
import { UIDashboardMetrics } from "./schema";

export function useDashboard(forceMock = false) {
  const useMock = forceMock || isMockEnabled("dashboard");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UIDashboardMetrics, Error>({
    queryKey: ["dashboard-metrics", useMock],
    queryFn: async () => {
      try {
        const raw = useMock
          ? await fetchDashboardMetricsMock()
          : await fetchDashboardMetricsReal();
        return adaptDashboardMetrics(raw, source);
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await fetchDashboardMetricsMock();
        return adaptDashboardMetrics(mockRaw, "Demo");
      }
    },
    staleTime: 1000 * 30,
  });
}

