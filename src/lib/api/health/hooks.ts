"use client";

import { useQuery } from "@tanstack/react-query";
import { isMockEnabled, SourceStatus } from "../client";
import { fetchHealthReal } from "./real";
import { fetchHealthMock } from "./mock";
import { adaptHealthResponse } from "./adapter";
import { UIHealthStatus } from "./schema";

export function useHealth(forceMock = false) {
  const useMock = forceMock || isMockEnabled("health");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UIHealthStatus, Error>({
    queryKey: ["health", useMock],
    queryFn: async () => {
      try {
        const raw = useMock ? await fetchHealthMock() : await fetchHealthReal();
        return adaptHealthResponse(raw, source);
      } catch (err: any) {
        if (!useMock) {
          // Do not silently fallback
          throw err;
        }
        const mockRaw = await fetchHealthMock();
        return adaptHealthResponse(mockRaw, "Demo");
      }
    },
    staleTime: 1000 * 15,
    retry: false,
  });
}

