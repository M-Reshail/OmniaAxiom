import { z } from "zod";

export const MessageItemSchema = z.object({
  id: z.string(),
  sender: z.enum(["user", "agent", "system"]),
  sender_name: z.string().optional(),
  text: z.string(),
  timestamp: z.string(),
  language: z.string().optional(),
  extracted_intent: z.string().optional(),
});

export const ConversationThreadSchema = z.object({
  id: z.string(),
  tenant_id: z.string(),
  sender_phone: z.string(),
  sender_name: z.string(),
  domain: z.string(),
  status: z.enum(["active", "resolved", "escalated", "pending"]),
  last_message: z.string(),
  last_activity: z.string(),
  unread_count: z.number().default(0),
  messages: z.array(MessageItemSchema).default([]),
});

export const ConversationThreadsListSchema = z.array(ConversationThreadSchema);

export type ConversationThread = z.infer<typeof ConversationThreadSchema>;
export type MessageItem = z.infer<typeof MessageItemSchema>;

export interface UIConversationThread extends ConversationThread {
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}

