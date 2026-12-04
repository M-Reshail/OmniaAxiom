"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isMockEnabled, SourceStatus } from "../client";
import {
  fetchMemoryMetricsReal,
  fetchUserPreferenceReal,
  deleteUserPreferenceReal,
  fetchConversationSummariesReal,
} from "./real";
import {
  fetchMemoryMetricsMock,
  fetchUserPreferenceMock,
  deleteUserPreferenceMock,
  fetchConversationSummariesMock,
} from "./mock";
import { adaptMemoryMetrics } from "./adapter";
import { UIMemoryMetrics, UserPreferenceData, ConversationSummariesData } from "./schema";

export function useMemoryMetrics(forceMock = false) {
  const useMock = forceMock || isMockEnabled("memory");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UIMemoryMetrics, Error>({
    queryKey: ["memory-metrics", useMock],
    queryFn: async () => {
      try {
        const raw = useMock ? await fetchMemoryMetricsMock() : await fetchMemoryMetricsReal();
        return adaptMemoryMetrics(raw, source);
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await fetchMemoryMetricsMock();
        return adaptMemoryMetrics(mockRaw, "Demo");
      }
    },
    staleTime: 1000 * 30,
  });
}

export function useUserPreference(tenantId: string, phone: string, forceMock = false) {
  const useMock = forceMock || isMockEnabled("memory");

  return useQuery<UserPreferenceData & { source: SourceStatus }, Error>({
    queryKey: ["user-preference", tenantId, phone, useMock],
    queryFn: async () => {
      if (!phone.trim()) {
        return {
          tenant_id: tenantId,
          sender_phone: "",
          preference: null,
          last_updated: null,
          source: useMock ? "Demo" : "Live",
        };
      }
      const res = useMock
        ? await fetchUserPreferenceMock(tenantId, phone.trim())
        : await fetchUserPreferenceReal(phone.trim());
      return { ...res, source: useMock ? "Demo" : "Live" };
    },
    enabled: Boolean(phone.trim()),
  });
}

export function useDeleteUserPreference() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ tenantId, phone }: { tenantId: string; phone: string }) => {
      const useMock = isMockEnabled("memory");
      return useMock
        ? deleteUserPreferenceMock(tenantId, phone.trim())
        : deleteUserPreferenceReal(phone.trim());
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["user-preference", vars.tenantId, vars.phone] });
      queryClient.invalidateQueries({ queryKey: ["user-preference"] });
    },
  });
}

export function useConversationSummaries(tenantId: string, phone: string, limit = 5, forceMock = false) {
  const useMock = forceMock || isMockEnabled("memory");

  return useQuery<ConversationSummariesData & { source: SourceStatus }, Error>({
    queryKey: ["conversation-summaries", tenantId, phone, limit, useMock],
    queryFn: async () => {
      if (!phone.trim()) {
        return {
          tenant_id: tenantId,
          sender_phone: "",
          summaries: [],
          source: useMock ? "Demo" : "Live",
        };
      }
      const res = useMock
        ? await fetchConversationSummariesMock(tenantId, phone.trim())
        : await fetchConversationSummariesReal(phone.trim(), limit);
      return { ...res, source: useMock ? "Demo" : "Live" };
    },
    enabled: Boolean(phone.trim()),
  });
}
