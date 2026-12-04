import { backendFetch } from "../client";
import {
  MemoryMetricsResponse,
  MemoryMetricsResponseSchema,
  UserPreferenceData,
  UserPreferenceDataSchema,
  ConversationSummariesData,
  ConversationSummariesDataSchema,
} from "./schema";

export async function fetchMemoryMetricsReal(): Promise<MemoryMetricsResponse> {
  const data = await backendFetch<any>("/api/v1/memory/metrics");
  return MemoryMetricsResponseSchema.parse(data);
}

export async function fetchUserPreferenceReal(
  senderPhone: string
): Promise<UserPreferenceData> {
  const data = await backendFetch<any>(
    `/api/v1/memory/preferences/${encodeURIComponent(senderPhone)}`
  );
  return UserPreferenceDataSchema.parse(data);
}

export async function deleteUserPreferenceReal(
  senderPhone: string
): Promise<{ tenant_id?: string; sender_phone?: string; status: string; message?: string }> {
  return backendFetch<{ tenant_id?: string; sender_phone?: string; status: string; message?: string }>(
    `/api/v1/memory/preferences/${encodeURIComponent(senderPhone)}`,
    { method: "DELETE" }
  );
}

export async function fetchConversationSummariesReal(
  senderPhone: string,
  limit = 5
): Promise<ConversationSummariesData> {
  const data = await backendFetch<any>(
    `/api/v1/memory/conversations/${encodeURIComponent(senderPhone)}`,
    {},
    { limit }
  );
  return ConversationSummariesDataSchema.parse(data);
}
