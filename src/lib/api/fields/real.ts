import { backendFetch, backendFetchEnvelope } from "../client";
import {
  FieldDefinitionResponse,
  FieldDefinitionsListSchema,
  FieldDefinitionResponseSchema,
  FieldDefinitionCreate,
  FieldDefinitionUpdate,
} from "./schema";

export async function fetchFieldsReal(
  domain = "real_estate",
  entityType = "property",
  tenantId?: string
): Promise<FieldDefinitionResponse[]> {
  const data = await backendFetch<any[]>("/api/v1/fields", {}, {
    domain,
    entity_type: entityType,
    tenant_id: tenantId,
  });
  return FieldDefinitionsListSchema.parse(data);
}

export async function createFieldReal(
  payload: FieldDefinitionCreate,
  tenantId?: string
): Promise<FieldDefinitionResponse> {
  const data = await backendFetch<any>(
    "/api/v1/fields",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    { tenant_id: tenantId }
  );
  return FieldDefinitionResponseSchema.parse(data);
}

export async function updateFieldReal(
  fieldId: string,
  payload: FieldDefinitionUpdate,
  tenantId?: string
): Promise<FieldDefinitionResponse> {
  const data = await backendFetch<any>(
    `/api/v1/fields/${fieldId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
    { tenant_id: tenantId }
  );
  return FieldDefinitionResponseSchema.parse(data);
}

export async function deleteFieldReal(
  fieldId: string,
  tenantId?: string
): Promise<{ success: boolean; message?: string }> {
  const env = await backendFetchEnvelope<{ success?: boolean; message?: string } | null>(
    `/api/v1/fields/${fieldId}`,
    { method: "DELETE" },
    { tenant_id: tenantId }
  );
  if (env.data && typeof env.data === "object" && "success" in env.data) {
    return {
      success: Boolean(env.data.success),
      message: env.data.message || env.message,
    };
  }
  return {
    success: true,
    message: env.message || `Field '${fieldId}' deleted successfully.`,
  };
}
