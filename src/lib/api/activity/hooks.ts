"use client";

import { useQuery } from "@tanstack/react-query";
import { isMockEnabled, SourceStatus } from "../client";
import { fetchActivityLogsReal } from "./real";
import { fetchActivityLogsMock } from "./mock";
import { adaptActivityItem } from "./adapter";
import { UIActivityItem } from "./schema";

export function useActivity(forceMock = false) {
  const useMock = forceMock || isMockEnabled("activity");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UIActivityItem[], Error>({
    queryKey: ["activity", useMock],
    queryFn: async () => {
      try {
        const raw = useMock ? await fetchActivityLogsMock() : await fetchActivityLogsReal();
        return raw.map((a) => adaptActivityItem(a, source));
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await fetchActivityLogsMock();
        return mockRaw.map((a) => adaptActivityItem(a, "Demo"));
      }
    },
    staleTime: 1000 * 20,
  });
}

