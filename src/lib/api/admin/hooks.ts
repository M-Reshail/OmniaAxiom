"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../../context/AuthContext";
import {
  approveAdminVerificationReal,
  bindAdminWorkspaceWhatsappChannelReal,
  fetchAdminVerificationDetailReal,
  fetchAdminVerificationsReal,
  rejectAdminVerificationReal,
} from "./real";
import {
  AdminQueueItem,
  AdminQueueStatus,
  AdminVerificationDetail,
  ChannelBindRequest,
} from "./schema";

export function useAdminVerificationQueue(status: AdminQueueStatus = "pending") {
  const { isAuthenticated } = useAuth();

  return useQuery<AdminQueueItem[], Error>({
    queryKey: ["admin-verifications", status, isAuthenticated],
    queryFn: () => fetchAdminVerificationsReal(status),
    enabled: isAuthenticated,
    retry: false,
    staleTime: 1000 * 15,
  });
}

export function useAdminVerificationDetail(verificationId: string | null) {
  const { isAuthenticated } = useAuth();

  return useQuery<AdminVerificationDetail, Error>({
    queryKey: ["admin-verification-detail", verificationId],
    queryFn: () => fetchAdminVerificationDetailReal(verificationId!),
    enabled: isAuthenticated && Boolean(verificationId),
    retry: false,
  });
}

export function useApproveAdminVerification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (verificationId: string) =>
      approveAdminVerificationReal(verificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-verifications"] });
      queryClient.invalidateQueries({ queryKey: ["admin-verification-detail"] });
      queryClient.invalidateQueries({ queryKey: ["workspace-verification"] });
    },
  });
}

export function useRejectAdminVerification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      verificationId,
      reason,
    }: {
      verificationId: string;
      reason: string;
    }) => rejectAdminVerificationReal(verificationId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-verifications"] });
      queryClient.invalidateQueries({ queryKey: ["admin-verification-detail"] });
      queryClient.invalidateQueries({ queryKey: ["workspace-verification"] });
    },
  });
}

export function useBindWorkspaceWhatsappChannel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      tenantId,
      payload,
    }: {
      tenantId: string;
      payload: ChannelBindRequest;
    }) => bindAdminWorkspaceWhatsappChannelReal(tenantId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });
}
