import { z } from "zod";
import { backendFetch, buildBackendUrl, getStoredAccessToken } from "../client";
import { TenantOut, TenantOutSchema } from "../auth/schema";
import {
  AdminQueueItem,
  AdminQueueItemSchema,
  AdminQueueStatus,
  AdminVerificationDetail,
  AdminVerificationDetailSchema,
  ChannelBindRequest,
} from "./schema";

export async function fetchAdminVerificationsReal(
  status: AdminQueueStatus = "pending"
): Promise<AdminQueueItem[]> {
  const data = await backendFetch<any[]>(
    "/api/v1/admin/verifications",
    {},
    { status }
  );
  return z.array(AdminQueueItemSchema).parse(data);
}

export async function fetchAdminVerificationDetailReal(
  verificationId: string
): Promise<AdminVerificationDetail> {
  const data = await backendFetch<any>(
    `/api/v1/admin/verifications/${encodeURIComponent(verificationId)}`
  );
  return AdminVerificationDetailSchema.parse(data);
}

export async function fetchAdminPhotoBlobReal(
  verificationId: string,
  index: number
): Promise<Blob> {
  const url = buildBackendUrl(
    `/api/v1/admin/verifications/${encodeURIComponent(verificationId)}/photos/${index}`
  );
  const token = getStoredAccessToken();
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    throw new Error(`Could not load photo (${res.status})`);
  }
  return res.blob();
}

export async function approveAdminVerificationReal(
  verificationId: string
): Promise<AdminVerificationDetail> {
  const data = await backendFetch<any>(
    `/api/v1/admin/verifications/${encodeURIComponent(verificationId)}/approve`,
    { method: "POST" }
  );
  return AdminVerificationDetailSchema.parse(data);
}

export async function rejectAdminVerificationReal(
  verificationId: string,
  reason: string
): Promise<AdminVerificationDetail> {
  const data = await backendFetch<any>(
    `/api/v1/admin/verifications/${encodeURIComponent(verificationId)}/reject`,
    {
      method: "POST",
      body: JSON.stringify({ reason: reason.trim() }),
    }
  );
  return AdminVerificationDetailSchema.parse(data);
}

export async function bindAdminWorkspaceWhatsappChannelReal(
  tenantId: string,
  payload: ChannelBindRequest
): Promise<TenantOut> {
  const data = await backendFetch<any>(
    `/api/v1/admin/workspaces/${encodeURIComponent(tenantId)}/whatsapp-channel`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    }
  );
  return TenantOutSchema.parse(data);
}
