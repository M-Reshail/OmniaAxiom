import { backendFetch } from "../client";
import { ExtractionRequest, ExtractionData, ExtractionDataSchema } from "./schema";

export async function extractIntentReal(
  payload: ExtractionRequest,
  tenantId?: string
): Promise<ExtractionData> {
  const data = await backendFetch<any>(
    "/api/v1/intent/extract",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    { tenant_id: tenantId }
  );
  return ExtractionDataSchema.parse(data);
}

