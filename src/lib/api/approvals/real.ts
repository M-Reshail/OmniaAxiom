import { backendFetch, backendFetchEnvelope } from "../client";
import {
  ApprovalItem,
  BackendApprovalDecisionResponse,
  BackendApprovalDecisionResponseSchema,
  BackendApprovalsListSchema,
} from "./schema";

export async function fetchApprovalsReal(): Promise<ApprovalItem[]> {
  const data = await backendFetch<any[]>("/api/v1/approvals");
  const rows = BackendApprovalsListSchema.parse(data);
  return rows.map((row) => ({
    id: row.code,
    code: row.code,
    tenant_id: "",
    property_id: "",
    property_title: row.summary,
    change_type: row.payload_type,
    proposed_by_phone: "",
    proposed_by_name: row.submitted_by_name || "Workspace Agent",
    status: "pending",
    diff: {},
    created_at: row.created_at,
    expires_at: row.expires_at ?? null,
  }));
}

export async function decideApprovalReal(
  approvalCode: string,
  decision: "approved" | "rejected",
  _notes?: string
): Promise<BackendApprovalDecisionResponse> {
  const action = decision === "approved" ? "approve" : "reject";
  const env = await backendFetchEnvelope<any>(
    `/api/v1/approvals/${encodeURIComponent(approvalCode)}/${action}`,
    {
      method: "POST",
    }
  );
  const raw = env.data && typeof env.data === "object" ? env.data : {};
  const outcome =
    raw.decision ??
    raw.status ??
    (decision === "approved" ? "approved" : "rejected");

  return BackendApprovalDecisionResponseSchema.parse({
    status: outcome,
    decision: outcome,
    code: raw.code ?? approvalCode,
    message: raw.message || env.message || `Proposal ${outcome}.`,
  });
}

