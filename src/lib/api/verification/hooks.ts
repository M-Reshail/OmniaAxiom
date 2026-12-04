"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getRuntimeDemoMode, getStoredAccessToken } from "../client";
import { fetchVerificationMock, submitVerificationMock } from "./mock";
import { fetchVerificationReal, submitVerificationReal } from "./real";
import { SubmitVerificationInput, UIVerificationOut } from "./schema";

function shouldTryVerificationLive(): boolean {
  if (typeof window === "undefined") return false;
  if (getRuntimeDemoMode() === true) return false;
  return Boolean(getStoredAccessToken());
}

export function useWorkspaceVerification() {
  const tryLive = shouldTryVerificationLive();

  return useQuery<UIVerificationOut, Error>({
    queryKey: ["workspace-verification", tryLive],
    queryFn: async () => {
      if (!tryLive) {
        const mock = await fetchVerificationMock();
        return { ...mock, source: "Demo" };
      }
      try {
        const live = await fetchVerificationReal();
        return { ...live, source: "Live" };
      } catch (err: any) {
        if (err?.status === 404 || err?.status === 501) {
          const fallback = await fetchVerificationMock();
          return { ...fallback, source: "Not exposed by backend" };
        }
        throw err;
      }
    },
    staleTime: 1000 * 30,
  });
}

export function useSubmitWorkspaceVerification(isLive: boolean) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: SubmitVerificationInput) => {
      return isLive ? submitVerificationReal(input) : submitVerificationMock(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspace-verification"] });
      queryClient.invalidateQueries({ queryKey: ["auth-requirements"] });
    },
  });
}
