import { z } from "zod";

export const MemoryMetricsRawSchema = z.object({
  tokens_recent_messages: z.number(),
  tokens_durable_preferences: z.number(),
  tokens_workflow_state: z.number(),
  total_tokens: z.number(),
  retrieval_latency_ms: z.number(),
  preference_hits: z.number(),
  preference_misses: z.number(),
});

export const MemoryMetricsDataSchema = z.object({
  service: z.string(),
  current_metrics: MemoryMetricsRawSchema,
  timestamp: z.string(),
});

export const MemoryMetricsResponseSchema = z.union([
  MemoryMetricsDataSchema,
  z.object({
    success: z.boolean(),
    data: MemoryMetricsDataSchema,
    error: z.string().nullable().optional(),
    meta: z.any().optional(),
  }).transform((val) => val.data),
]);

export const UserPreferenceDataSchema = z.object({
  tenant_id: z.string(),
  sender_phone: z.string(),
  preference: z.string().nullable(),
  confidence: z.number().optional().nullable(),
  last_updated: z.string().nullable(),
  extracted_from: z.string().optional().nullable(),
  message: z.string().optional(),
});

export const ConversationSummaryItemSchema = z.object({
  id: z.string(),
  summary: z.string(),
  turn_count: z.number(),
  created_at: z.string().nullable(),
});

export const ConversationSummariesDataSchema = z.object({
  tenant_id: z.string(),
  sender_phone: z.string(),
  summaries: z.array(ConversationSummaryItemSchema),
});

export type MemoryMetricsResponse = z.infer<typeof MemoryMetricsResponseSchema>;
export type UserPreferenceData = z.infer<typeof UserPreferenceDataSchema>;
export type ConversationSummariesData = z.infer<typeof ConversationSummariesDataSchema>;

export interface UIMemoryMetrics {
  totalTokens: number;
  tokensRecentMessages: number;
  tokensDurablePreferences: number;
  tokensWorkflowState: number;
  retrievalLatencyMs: number;
  preferenceHits: number;
  preferenceMisses: number;
  service: string;
  timestamp: string;
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}

