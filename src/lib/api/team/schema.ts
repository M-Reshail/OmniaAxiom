import { z } from "zod";

export const WorkspaceNumberOutSchema = z.object({
  id: z.string(),
  phone_number: z.string(),
  role: z.string(),
  label: z.string().nullable().optional(),
  status: z.enum(["invited", "active", "expired", "revoked"]).or(z.string()),
  is_primary: z.boolean().default(false),
  invite_expires_at: z.string().nullable().optional(),
});

export const WorkspaceNumbersListSchema = z.array(WorkspaceNumberOutSchema);

export const NumberInviteRequestSchema = z.object({
  phone_number: z.string().min(7).max(32),
  role: z.enum(["owner", "agent"]).default("agent"),
  label: z.string().max(100).nullable().optional(),
});

export const NumberInvitedResponseSchema = z.object({
  number: WorkspaceNumberOutSchema,
  join_code: z.string(),
  join_message: z.string(),
  join_link: z.string().nullable().optional(),
  instructions: z.string(),
});

export const TeamMemberSchema = z.object({
  id: z.string(),
  tenant_id: z.string().default(""),
  phone_number_normalized: z.string(),
  display_name: z.string(),
  role: z.enum(["owner", "agent", "admin", "dealer", "operator", "buyer"]).default("dealer"),
  is_active: z.boolean().default(true),
  invite_status: z.string().optional(),
  is_primary: z.boolean().optional(),
  invite_expires_at: z.string().nullable().optional(),
  created_at: z.string().optional(),
});

export const TeamMembersListSchema = z.array(TeamMemberSchema);

export type WorkspaceNumberOut = z.infer<typeof WorkspaceNumberOutSchema>;
export type NumberInviteRequest = z.infer<typeof NumberInviteRequestSchema>;
export type NumberInvitedResponse = z.infer<typeof NumberInvitedResponseSchema>;
export type TeamMember = z.infer<typeof TeamMemberSchema>;

export interface UITeamMember extends TeamMember {
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}

