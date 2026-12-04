import { backendFetch } from "../client";
import { ActivityLogItem, ActivityLogsListSchema } from "./schema";

export async function fetchActivityLogsReal(): Promise<ActivityLogItem[]> {
  const data = await backendFetch<any[]>("/api/v1/activity");
  return ActivityLogsListSchema.parse(data);
}

