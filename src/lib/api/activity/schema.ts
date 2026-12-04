import { z } from "zod";

export const ActivityLogItemSchema = z.object({
  id: z.string(),
  tenant_id: z.string(),
  domain: z.string(),
  event_type: z.enum([
    "whatsapp_message",
    "lead_qualified",
    "listing_created",
    "order_placed",
    "visit_booked",
    "schema_modified",
    "system_alert",
  ]),
  actor: z.string(),
  actor_role: z.string(),
  description: z.string(),
  timestamp: z.string(),
  latency_ms: z.number().optional(),
  status: z.enum(["success", "warning", "failure"]).default("success"),
  payload_summary: z.string().optional(),
});

export const ActivityLogsListSchema = z.array(ActivityLogItemSchema);

export type ActivityLogItem = z.infer<typeof ActivityLogItemSchema>;

export interface UIActivityItem extends ActivityLogItem {
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}

