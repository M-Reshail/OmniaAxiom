import { z } from "zod";

export const ChannelConfigSchema = z.object({
  id: z.string(),
  tenant_id: z.string(),
  provider: z.literal("whatsapp_cloud").default("whatsapp_cloud"),
  phone_number_id: z.string(),
  waba_id: z.string(),
  verify_token: z.string(),
  display_phone_number: z.string(),
  status: z.enum(["connected", "disconnected", "pending"]).default("connected"),
  webhook_url: z.string(),
  last_webhook_received_at: z.string().nullable().optional(),
});

export type ChannelConfig = z.infer<typeof ChannelConfigSchema>;

export interface UIChannelConfig extends ChannelConfig {
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}

