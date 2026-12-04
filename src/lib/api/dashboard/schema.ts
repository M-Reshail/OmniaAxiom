import { z } from "zod";

export const DashboardKpiMetricsSchema = z.object({
  activeAgentsCount: z.number().default(4),
  whatsappChannelHealth: z.string().default("100%"),
  monthlyConversations: z.number().default(3020),
  averageLatencyMs: z.number().default(210),
  conversationVolume7d: z.array(
    z.object({
      day: z.string(),
      count: z.number(),
    })
  ).default([]),
  domainBreakdown: z.array(
    z.object({
      domain: z.string(),
      percentage: z.number(),
      activeThreads: z.number(),
    })
  ).default([]),
});

export type DashboardKpiMetrics = z.infer<typeof DashboardKpiMetricsSchema>;

export interface UIDashboardMetrics extends DashboardKpiMetrics {
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}

