import { MemoryMetricsResponse, UserPreferenceData, ConversationSummariesData } from "./schema";

export async function fetchMemoryMetricsMock(): Promise<MemoryMetricsResponse> {
  return {
    service: "hybrid_memory (mock)",
    current_metrics: {
      tokens_recent_messages: 142,
      tokens_durable_preferences: 84,
      tokens_workflow_state: 45,
      total_tokens: 271,
      retrieval_latency_ms: 14.2,
      preference_hits: 18,
      preference_misses: 3,
    },
    timestamp: new Date().toISOString(),
  };
}

export async function fetchUserPreferenceMock(
  tenantId: string,
  senderPhone: string
): Promise<UserPreferenceData> {
  return {
    tenant_id: tenantId,
    sender_phone: senderPhone,
    preference: "Prefers 5-10 marla plots in DHA Phase 5 or 6, budget under 2.5 Crore",
    confidence: 0.95,
    last_updated: new Date().toISOString(),
    extracted_from: "conv-8842-dha",
  };
}

export async function deleteUserPreferenceMock(
  tenantId: string,
  senderPhone: string
): Promise<{ status: string }> {
  return {
    status: "deactivated",
  };
}

export async function fetchConversationSummariesMock(
  tenantId: string,
  senderPhone: string
): Promise<ConversationSummariesData> {
  return {
    tenant_id: tenantId,
    sender_phone: senderPhone,
    summaries: [
      {
        id: "c7a8b9c0-1234-5678-9abc-def012345678",
        summary:
          "Buyer inquired about DHA Phase 5 commercial plots. Budget PKR 2.5 Cr. Requested site visit for Saturday morning.",
        turn_count: 8,
        created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
      },
      {
        id: "c7a8b9c0-1234-5678-9abc-def012345679",
        summary: "Followed up on site visit confirmation. Dealer assigned.",
        turn_count: 4,
        created_at: new Date(Date.now() - 3600000 * 28).toISOString(),
      },
    ],
  };
}

