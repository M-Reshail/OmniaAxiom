"use client";

import { useQuery } from "@tanstack/react-query";
import { isMockEnabled, SourceStatus } from "../client";
import { fetchConversationsReal } from "./real";
import { fetchConversationsMock } from "./mock";
import { adaptConversationThread } from "./adapter";
import { UIConversationThread } from "./schema";

export function useConversations(forceMock = false) {
  const useMock = forceMock || isMockEnabled("conversations");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UIConversationThread[], Error>({
    queryKey: ["conversations", useMock],
    queryFn: async () => {
      try {
        const raw = useMock ? await fetchConversationsMock() : await fetchConversationsReal();
        return raw.map((c) => adaptConversationThread(c, source));
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await fetchConversationsMock();
        return mockRaw.map((c) => adaptConversationThread(c, "Demo"));
      }
    },
    staleTime: 1000 * 30,
  });
}

