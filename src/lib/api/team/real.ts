import { backendFetch } from "../client";
import {
  NumberInviteRequest,
  NumberInvitedResponse,
  NumberInvitedResponseSchema,
  TeamMember,
  WorkspaceNumberOut,
  WorkspaceNumberOutSchema,
  WorkspaceNumbersListSchema,
} from "./schema";

export function mapWorkspaceNumberToTeamMember(n: WorkspaceNumberOut): TeamMember {
  return {
    id: n.id,
    tenant_id: "",
    phone_number_normalized: n.phone_number,
    display_name: n.label || (n.is_primary ? "Primary Owner" : n.phone_number),
    role: n.role === "owner" ? "owner" : "agent",
    is_active: n.status === "active",
    invite_status: n.status,
    is_primary: n.is_primary,
    invite_expires_at: n.invite_expires_at ?? null,
  };
}

export async function fetchWorkspaceNumbersReal(): Promise<TeamMember[]> {
  const data = await backendFetch<any[]>("/api/v1/workspace/numbers");
  const rows = WorkspaceNumbersListSchema.parse(data);
  return rows.map(mapWorkspaceNumberToTeamMember);
}

export async function inviteWorkspaceNumberReal(
  payload: NumberInviteRequest
): Promise<NumberInvitedResponse> {
  const data = await backendFetch<any>("/api/v1/workspace/numbers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return NumberInvitedResponseSchema.parse(data);
}

export async function revokeWorkspaceNumberReal(
  numberId: string
): Promise<WorkspaceNumberOut> {
  const data = await backendFetch<any>(
    `/api/v1/workspace/numbers/${encodeURIComponent(numberId)}`,
    {
      method: "DELETE",
    }
  );
  return WorkspaceNumberOutSchema.parse(data);
}

export async function makePrimaryWorkspaceNumberReal(
  numberId: string
): Promise<WorkspaceNumberOut> {
  const data = await backendFetch<any>(
    `/api/v1/workspace/numbers/${encodeURIComponent(numberId)}/make-primary`,
    {
      method: "POST",
    }
  );
  return WorkspaceNumberOutSchema.parse(data);
}

/** Backward-compatible exports */
export const fetchTeamMembersReal = fetchWorkspaceNumbersReal;

