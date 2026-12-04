import { backendFetch } from "../client";
import {
  isPendingApprovalResponse,
  PropertyDeleteResponse,
  PropertyPendingApprovalSchema,
  PropertyResponse,
  PropertiesListSchema,
  PropertyResponseSchema,
  PropertyCreateRequest,
  PropertyUpdateRequest,
  PropertyWriteResponse,
  PROPERTY_STATUS_VALUES,
} from "./schema";

export interface PropertyQueryFilters {
  status?: string;
  area?: string;
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
  offset?: number;
  tenantId?: string;
}

export async function fetchPropertiesReal(
  filters: PropertyQueryFilters = {}
): Promise<PropertyResponse[]> {
  if (filters.status === "all") {
    const batches = await Promise.all(
      PROPERTY_STATUS_VALUES.map((st) =>
        fetchPropertiesReal({ ...filters, status: st })
      )
    );
    const seen = new Set<string>();
    const merged: PropertyResponse[] = [];
    for (const batch of batches) {
      for (const item of batch) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          merged.push(item);
        }
      }
    }
    return merged.sort((a, b) =>
      (b.created_at || "").localeCompare(a.created_at || "")
    );
  }

  const queryParams: Record<string, any> = {
    status: filters.status,
    area: filters.area,
    min_price: filters.minPrice,
    max_price: filters.maxPrice,
    limit: filters.limit ?? 50,
    offset: filters.offset ?? 0,
    tenant_id: filters.tenantId,
  };

  const data = await backendFetch<any[]>("/api/v1/properties", {}, queryParams);
  return PropertiesListSchema.parse(data);
}

export async function fetchPropertyByIdReal(
  propertyId: string,
  tenantId?: string
): Promise<PropertyResponse> {
  const data = await backendFetch<any>(
    `/api/v1/properties/${propertyId}`,
    {},
    { tenant_id: tenantId }
  );
  return PropertyResponseSchema.parse(data);
}

export async function createPropertyReal(
  payload: PropertyCreateRequest,
  domain = "real_estate",
  tenantId?: string
): Promise<PropertyWriteResponse> {
  const data = await backendFetch<any>(
    "/api/v1/properties",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    { domain, tenant_id: tenantId }
  );
  if (isPendingApprovalResponse(data)) {
    return PropertyPendingApprovalSchema.parse(data);
  }
  return PropertyResponseSchema.parse(data);
}

export async function updatePropertyReal(
  propertyId: string,
  payload: PropertyUpdateRequest,
  domain = "real_estate",
  tenantId?: string
): Promise<PropertyWriteResponse> {
  const data = await backendFetch<any>(
    `/api/v1/properties/${propertyId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
    { domain, tenant_id: tenantId }
  );
  if (isPendingApprovalResponse(data)) {
    return PropertyPendingApprovalSchema.parse(data);
  }
  return PropertyResponseSchema.parse(data);
}

export async function deletePropertyReal(
  propertyId: string,
  tenantId?: string
): Promise<PropertyDeleteResponse> {
  return backendFetch<PropertyDeleteResponse>(
    `/api/v1/properties/${propertyId}`,
    { method: "DELETE" },
    { tenant_id: tenantId }
  );
}
