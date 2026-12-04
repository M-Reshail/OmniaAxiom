import { DashboardKpiMetrics } from "./schema";

export async function fetchDashboardMetricsMock(): Promise<DashboardKpiMetrics> {
  return {
    activeAgentsCount: 4,
    whatsappChannelHealth: "Connected (Demo)",
    monthlyConversations: 3020,
    averageLatencyMs: 184,
    conversationVolume7d: [
      { day: "Mon", count: 420 },
      { day: "Tue", count: 512 },
      { day: "Wed", count: 630 },
      { day: "Thu", count: 490 },
      { day: "Fri", count: 580 },
      { day: "Sat", count: 710 },
      { day: "Sun", count: 680 },
    ],
    domainBreakdown: [
      { domain: "Real Estate", percentage: 55, activeThreads: 42 },
      { domain: "Wholesale & FMCG", percentage: 25, activeThreads: 18 },
      { domain: "Healthcare", percentage: 12, activeThreads: 9 },
      { domain: "Automotive", percentage: 8, activeThreads: 6 },
    ],
  };
}

