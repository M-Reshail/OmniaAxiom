import { ConversationThread, UIConversationThread } from "./schema";
import { SourceStatus } from "../client";

export function adaptConversationThread(
  raw: ConversationThread,
  source: SourceStatus
): UIConversationThread {
  return {
    ...raw,
    source,
  };
}

