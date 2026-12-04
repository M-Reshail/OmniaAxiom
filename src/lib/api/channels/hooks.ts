"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isMockEnabled, SourceStatus } from "../client";
import { fetchChannelConfigReal, updateChannelConfigReal } from "./real";
import { fetchChannelConfigMock, updateChannelConfigMock } from "./mock";
import { adaptChannelConfig } from "./adapter";
import { UIChannelConfig, ChannelConfig } from "./schema";

export function useChannelConfig(forceMock = false) {
  const useMock = forceMock || isMockEnabled("channels");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UIChannelConfig, Error>({
    queryKey: ["channel-config", useMock],
    queryFn: async () => {
      try {
        const raw = useMock ? await fetchChannelConfigMock() : await fetchChannelConfigReal();
        return adaptChannelConfig(raw, source);
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await fetchChannelConfigMock();
        return adaptChannelConfig(mockRaw, "Demo");
      }
    },
    staleTime: 1000 * 30,
  });
}

export function useUpdateChannelConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: Partial<ChannelConfig>) => {
      const useMock = isMockEnabled("channels");
      return useMock ? updateChannelConfigMock(payload) : updateChannelConfigReal(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["channel-config"] });
    },
  });
}

