import { z } from "zod";

export const VisitItemSchema = z.object({
  id: z.string(),
  tenant_id: z.string(),
  property_id: z.string().nullable().optional(),
  property_title: z.string().default("Property Visit"),
  buyer_name: z.string().default("Buyer"),
  buyer_phone_normalized: z.string(),
  dealer_id: z.string().nullable().optional(),
  dealer_name: z.string().default("Unassigned"),
  visit_time: z.string().nullable().optional(),
  status: z.enum(["scheduled", "completed", "cancelled", "rescheduled"]).default("scheduled"),
  notes: z.string().nullable().optional(),
  calendar_event_id: z.string().nullable().optional(),
  ics_download_url: z.string().optional(),
  created_at: z.string().optional(),
});

export const VisitsListSchema = z.array(VisitItemSchema);

export type VisitItem = z.infer<typeof VisitItemSchema>;

export interface UIVisitItem extends VisitItem {
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}

