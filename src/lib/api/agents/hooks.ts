"use client";

import { useQuery } from "@tanstack/react-query";
import { isMockEnabled, SourceStatus } from "../client";
import { fetchAgentsReal } from "./real";
import { fetchAgentsMock } from "./mock";
import { adaptAgentItem } from "./adapter";
import { UIAgentItem } from "./schema";

export function useAgents(forceMock = false) {
  const useMock = forceMock || isMockEnabled("agents");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UIAgentItem[], Error>({
    queryKey: ["agents", useMock],
    queryFn: async () => {
      try {
        const raw = useMock ? await fetchAgentsMock() : await fetchAgentsReal();
        return raw.map((a) => adaptAgentItem(a, source));
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await fetchAgentsMock();
        return mockRaw.map((a) => adaptAgentItem(a, "Demo"));
      }
    },
    staleTime: 1000 * 30,
  });
}

