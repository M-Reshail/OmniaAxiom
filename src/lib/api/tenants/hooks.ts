"use client";

import { useQuery } from "@tanstack/react-query";
import { isMockEnabled, SourceStatus } from "../client";
import { fetchTenantsReal } from "./real";
import { fetchTenantsMock } from "./mock";
import { adaptTenantItem } from "./adapter";
import { UITenantItem } from "./schema";

export function useTenants(forceMock = false) {
  const useMock = forceMock || isMockEnabled("tenants");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UITenantItem[], Error>({
    queryKey: ["tenants", useMock],
    queryFn: async () => {
      try {
        const raw = useMock ? await fetchTenantsMock() : await fetchTenantsReal();
        return raw.map((t) => adaptTenantItem(t, source));
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await fetchTenantsMock();
        return mockRaw.map((t) => adaptTenantItem(t, "Demo"));
      }
    },
    staleTime: 1000 * 60,
  });
}

