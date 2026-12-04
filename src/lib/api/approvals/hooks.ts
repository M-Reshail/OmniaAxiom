"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isMockEnabled, SourceStatus } from "../client";
import { fetchApprovalsReal, decideApprovalReal } from "./real";
import { fetchApprovalsMock, decideApprovalMock } from "./mock";
import { adaptApprovalItem } from "./adapter";
import { UIApprovalItem } from "./schema";

export function useApprovals(forceMock = false) {
  const useMock = forceMock || isMockEnabled("approvals");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UIApprovalItem[], Error>({
    queryKey: ["approvals", useMock],
    queryFn: async () => {
      try {
        const raw = useMock ? await fetchApprovalsMock() : await fetchApprovalsReal();
        return raw.map((a) => adaptApprovalItem(a, source));
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await fetchApprovalsMock();
        return mockRaw.map((a) => adaptApprovalItem(a, "Demo"));
      }
    },
    staleTime: 1000 * 30,
  });
}

export function useDecideApproval() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      approvalId,
      decision,
      notes,
    }: {
      approvalId: string;
      decision: "approved" | "rejected";
      notes?: string;
    }) => {
      const useMock = isMockEnabled("approvals");
      return useMock
        ? decideApprovalMock(approvalId, decision)
        : decideApprovalReal(approvalId, decision, notes);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approvals"] });
    },
  });
}

