import { MemoryMetricsResponse, UIMemoryMetrics } from "./schema";
import { SourceStatus } from "../client";

export function adaptMemoryMetrics(
  raw: MemoryMetricsResponse,
  source: SourceStatus
): UIMemoryMetrics {
  const m = raw.current_metrics;
  return {
    totalTokens: m.total_tokens,
    tokensRecentMessages: m.tokens_recent_messages,
    tokensDurablePreferences: m.tokens_durable_preferences,
    tokensWorkflowState: m.tokens_workflow_state,
    retrievalLatencyMs: m.retrieval_latency_ms,
    preferenceHits: m.preference_hits,
    preferenceMisses: m.preference_misses,
    service: raw.service,
    timestamp: raw.timestamp,
    source,
  };
}

