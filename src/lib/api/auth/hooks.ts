"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  changeMyPhoneReal,
  createWorkspaceReal,
  fetchDomainsReal,
  fetchRequirementsReal,
  setWhatsappBusinessNumberReal,
  updateProfileReal,
} from "./real";
import {
  BusinessNumberRequest,
  ChangePhoneRequest,
  DomainOut,
  ProfileUpdateRequest,
  RequirementsResponse,
  WorkspaceCreateRequest,
} from "./schema";
import { useAuth } from "../../../context/AuthContext";

export function useChangeOwnerPhone() {
  const queryClient = useQueryClient();
  const { refreshProfile } = useAuth();

  return useMutation({
    mutationFn: async (payload: ChangePhoneRequest) => {
      return changeMyPhoneReal(payload);
    },
    onSuccess: async () => {
      await refreshProfile();
      queryClient.invalidateQueries();
    },
  });
}

export function useSetBusinessWhatsappNumber() {
  const queryClient = useQueryClient();
  const { refreshProfile } = useAuth();

  return useMutation({
    mutationFn: async (payload: BusinessNumberRequest) => {
      return setWhatsappBusinessNumberReal(payload);
    },
    onSuccess: async () => {
      await refreshProfile();
      queryClient.invalidateQueries();
    },
  });
}

export function useRequirements(action?: string) {
  const { isAuthenticated } = useAuth();

  return useQuery<RequirementsResponse, Error>({
    queryKey: ["auth-requirements", isAuthenticated, action ?? "all"],
    queryFn: () => fetchRequirementsReal(action),
    enabled: isAuthenticated,
    staleTime: 1000 * 30,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { refreshProfile } = useAuth();

  return useMutation({
    mutationFn: async (payload: ProfileUpdateRequest) => {
      return updateProfileReal(payload);
    },
    onSuccess: async () => {
      await refreshProfile();
      queryClient.invalidateQueries();
    },
  });
}

export function useDomains() {
  return useQuery<DomainOut[], Error>({
    queryKey: ["domains-catalog"],
    queryFn: async () => {
      try {
        return await fetchDomainsReal();
      } catch {
        return [{ key: "property", display_name: "Real Estate & Housing" }];
      }
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateWorkspace() {
  const queryClient = useQueryClient();
  const { completeSessionAuth } = useAuth();

  return useMutation({
    mutationFn: async (payload: WorkspaceCreateRequest) => {
      return createWorkspaceReal(payload);
    },
    onSuccess: (authRes) => {
      completeSessionAuth(authRes);
      queryClient.invalidateQueries();
    },
  });
}
