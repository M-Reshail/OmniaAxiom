"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getRuntimeDemoMode, getStoredAccessToken, SourceStatus } from "../client";
import {
  fetchWorkspaceNumbersReal,
  inviteWorkspaceNumberReal,
  makePrimaryWorkspaceNumberReal,
  revokeWorkspaceNumberReal,
} from "./real";
import { fetchTeamMembersMock, updateTeamMemberRoleMock, inviteTeamMemberMock } from "./mock";
import { adaptTeamMember } from "./adapter";
import { NumberInviteRequest, UITeamMember } from "./schema";

function shouldTryWorkspaceNumbers(): boolean {
  if (typeof window === "undefined") return false;
  if (getRuntimeDemoMode() === true) return false;
  return Boolean(getStoredAccessToken());
}

export function useTeamMembers(forceMock = false) {
  const tryLive = !forceMock && shouldTryWorkspaceNumbers();

  return useQuery<UITeamMember[], Error>({
    queryKey: ["team-members", tryLive],
    queryFn: async () => {
      if (!tryLive) {
        const mockRaw = await fetchTeamMembersMock();
        return mockRaw.map((m) => adaptTeamMember(m, "Demo"));
      }
      try {
        const raw = await fetchWorkspaceNumbersReal();
        return raw.map((m) => adaptTeamMember(m, "Live"));
      } catch (err: any) {
        if (err?.status === 404 || err?.status === 501) {
          const mockRaw = await fetchTeamMembersMock();
          return mockRaw.map((m) => adaptTeamMember(m, "Not exposed by backend"));
        }
        throw err;
      }
    },
    staleTime: 1000 * 30,
  });
}

export function useUpdateTeamMemberRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      memberId,
      role,
    }: {
      memberId: string;
      role: "admin" | "dealer" | "operator";
    }) => {
      return updateTeamMemberRoleMock(memberId, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-members"] });
    },
  });
}

export function useInviteTeamMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { phone_number: string; display_name: string; role: string }) => {
      return inviteTeamMemberMock(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-members"] });
    },
  });
}

export function useInviteWorkspaceNumber() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: NumberInviteRequest) => {
      return inviteWorkspaceNumberReal(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-members"] });
    },
  });
}

export function useRevokeWorkspaceNumber() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (numberId: string) => {
      return revokeWorkspaceNumberReal(numberId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-members"] });
    },
  });
}

export function useMakePrimaryWorkspaceNumber() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (numberId: string) => {
      return makePrimaryWorkspaceNumberReal(numberId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-members"] });
    },
  });
}

