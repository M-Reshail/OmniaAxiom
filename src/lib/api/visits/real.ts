import { backendFetch } from "../client";
import { VisitItem, VisitsListSchema, VisitItemSchema } from "./schema";

export async function fetchVisitsReal(status?: string): Promise<VisitItem[]> {
  const data = await backendFetch<any[]>("/api/v1/visits", {}, { status });
  return VisitsListSchema.parse(data);
}

export async function updateVisitReal(
  visitId: string,
  payload: Partial<VisitItem>
): Promise<VisitItem> {
  const data = await backendFetch<any>(`/api/v1/visits/${visitId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return VisitItemSchema.parse(data);
}

