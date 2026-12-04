"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isMockEnabled, SourceStatus } from "../client";
import { fetchVisitsReal, updateVisitReal } from "./real";
import { fetchVisitsMock, updateVisitMock } from "./mock";
import { adaptVisitItem } from "./adapter";
import { UIVisitItem, VisitItem } from "./schema";

export function useVisits(status?: string, forceMock = false) {
  const useMock = forceMock || isMockEnabled("visits");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UIVisitItem[], Error>({
    queryKey: ["visits", status, useMock],
    queryFn: async () => {
      try {
        const raw = useMock ? await fetchVisitsMock(status) : await fetchVisitsReal(status);
        return raw.map((v) => adaptVisitItem(v, source));
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await fetchVisitsMock(status);
        return mockRaw.map((v) => adaptVisitItem(v, "Demo"));
      }
    },
    staleTime: 1000 * 30,
  });
}

export function useUpdateVisit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ visitId, payload }: { visitId: string; payload: Partial<VisitItem> }) => {
      const useMock = isMockEnabled("visits");
      return useMock ? updateVisitMock(visitId, payload) : updateVisitReal(visitId, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["visits"] });
    },
  });
}

