import { z } from "zod";

export const BackendApprovalItemSchema = z.object({
  code: z.string(),
  payload_type: z.string(),
  summary: z.string(),
  submitted_by_name: z.string().nullable().optional(),
  created_at: z.string(),
  expires_at: z.string().nullable().optional(),
});

export const BackendApprovalsListSchema = z.array(BackendApprovalItemSchema);

export const BackendApprovalDecisionResponseSchema = z.object({
  status: z.enum(["approved", "rejected", "failed"]),
  decision: z.enum(["approved", "rejected", "failed"]).optional(),
  code: z.string().optional(),
  message: z.string(),
});

export const ApprovalItemSchema = z.object({
  id: z.string(),
  code: z.string().optional(),
  tenant_id: z.string().optional().default(""),
  property_id: z.string().optional().default(""),
  property_title: z.string(),
  change_type: z.string(),
  proposed_by_phone: z.string().optional().default(""),
  proposed_by_name: z.string(),
  status: z.enum(["pending", "approved", "rejected"]).default("pending"),
  diff: z
    .record(
      z.string(),
      z.object({
        old_value: z.any(),
        new_value: z.any(),
      })
    )
    .default({}),
  reason: z.string().optional(),
  created_at: z.string(),
  expires_at: z.string().nullable().optional(),
});

export const ApprovalsListSchema = z.array(ApprovalItemSchema);

export type BackendApprovalItem = z.infer<typeof BackendApprovalItemSchema>;
export type BackendApprovalDecisionResponse = z.infer<typeof BackendApprovalDecisionResponseSchema>;
export type ApprovalItem = z.infer<typeof ApprovalItemSchema>;

export interface UIApprovalItem extends ApprovalItem {
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}

