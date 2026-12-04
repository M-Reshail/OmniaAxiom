import { z } from "zod";

export const AIAgentItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string(),
  domain: z.string(),
  status: z.enum(["active", "idle", "busy", "offline"]).default("idle"),
  languages: z.array(z.string()).default([]),
  accuracy_rate: z.number().default(0.95),
  messages_processed: z.number().default(0),
  description: z.string().optional(),
});

export const AIAgentsListSchema = z.array(AIAgentItemSchema);

export type AIAgentItem = z.infer<typeof AIAgentItemSchema>;

export interface UIAgentItem extends AIAgentItem {
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}

