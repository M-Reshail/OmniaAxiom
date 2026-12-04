import { backendFetch } from "../client";
import { AIAgentItem, AIAgentsListSchema } from "./schema";

export async function fetchAgentsReal(): Promise<AIAgentItem[]> {
  const data = await backendFetch<any[]>("/api/v1/agents");
  return AIAgentsListSchema.parse(data);
}

