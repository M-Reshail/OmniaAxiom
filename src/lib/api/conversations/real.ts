import { backendFetch } from "../client";
import { ConversationThread, ConversationThreadsListSchema } from "./schema";

export async function fetchConversationsReal(): Promise<ConversationThread[]> {
  const data = await backendFetch<any[]>("/api/v1/conversations");
  return ConversationThreadsListSchema.parse(data);
}

