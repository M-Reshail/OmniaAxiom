import { z } from "zod";

export const TenantItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  primary_domain: z.string(),
  status: z.enum(["active", "pending", "suspended"]).default("active"),
  whatsapp_number: z.string(),
  plan: z.string().default("Enterprise"),
  monthly_usage_percent: z.number().default(0),
  members_count: z.number().default(1),
  created_at: z.string().optional(),
});

export const TenantsListSchema = z.array(TenantItemSchema);

export type TenantItem = z.infer<typeof TenantItemSchema>;

export interface UITenantItem extends TenantItem {
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}

