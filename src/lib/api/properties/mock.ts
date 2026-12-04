import { PropertyResponse, PropertyCreateRequest, PropertyUpdateRequest } from "./schema";
import { PropertyQueryFilters } from "./real";

const MOCK_PROPERTIES_STORE: PropertyResponse[] = [
  {
    id: "prop-001",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    title: "10 Marla Commercial Plot - DHA Phase 5",
    description: "Main commercial avenue, 80ft road front, immediate possession.",
    price: 45000000,
    area: "DHA Phase 5, Lahore",
    status: "available",
    bedrooms: null,
    bathrooms: null,
    has_gas: true,
    has_electricity: true,
    utility_issues: null,
    custom_fields: {
      plot_size: "10 Marla",
      block: "Block CCA",
      possession_status: "Immediate",
    },
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: "prop-002",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    title: "1 Kanal Designer Luxury Villa - Phase 6",
    description: "Architect-designed 5 bed corner house with basement cinema.",
    price: 95000000,
    area: "DHA Phase 6, Lahore",
    status: "available",
    bedrooms: 5,
    bathrooms: 6,
    has_gas: true,
    has_electricity: true,
    utility_issues: null,
    custom_fields: {
      plot_size: "1 Kanal",
      block: "Sector B",
      possession_status: "Immediate",
    },
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: "prop-003",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    title: "5 Marla Residential Plot - Bahria Town",
    description: "Prime residential block, near park and mosque, all utilities on-site.",
    price: 8500000,
    area: "Bahria Town Sector C",
    status: "draft",
    bedrooms: null,
    bathrooms: null,
    has_gas: true,
    has_electricity: true,
    utility_issues: null,
    custom_fields: {
      plot_size: "5 Marla",
      block: "Block J",
      possession_status: "Immediate",
    },
    created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: "prop-004",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    title: "8 Marla Corner House - Gulberg III",
    description: "Token received; awaiting registry completion.",
    price: 52000000,
    area: "Gulberg III, Lahore",
    status: "reserved",
    bedrooms: 4,
    bathrooms: 4,
    has_gas: true,
    has_electricity: true,
    utility_issues: null,
    custom_fields: {
      plot_size: "8 Marla",
      block: "Block K",
      possession_status: "Immediate",
    },
    created_at: new Date(Date.now() - 86400000 * 9).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

let inMemoryProperties = [...MOCK_PROPERTIES_STORE];

export async function fetchPropertiesMock(
  filters: PropertyQueryFilters = {}
): Promise<PropertyResponse[]> {
  const filtered = inMemoryProperties.filter((p) => {
    if (filters.status && filters.status !== "all" && p.status !== filters.status) return false;
    if (
      filters.area &&
      !p.area?.toLowerCase().includes(filters.area.toLowerCase()) &&
      !p.title.toLowerCase().includes(filters.area.toLowerCase())
    ) {
      return false;
    }
    if (filters.minPrice !== undefined && (p.price ?? 0) < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && (p.price ?? 0) > filters.maxPrice) return false;
    return true;
  });

  const offset = filters.offset ?? 0;
  const limit = filters.limit ?? 50;
  return filtered.slice(offset, offset + limit);
}

export async function fetchPropertyByIdMock(propertyId: string): Promise<PropertyResponse> {
  const prop = inMemoryProperties.find((p) => p.id === propertyId);
  if (!prop) throw new Error(`Property ${propertyId} not found`);
  return prop;
}

export async function createPropertyMock(
  payload: PropertyCreateRequest,
  tenantId = "11111111-1111-1111-1111-111111111111"
): Promise<PropertyResponse> {
  const created: PropertyResponse = {
    id: `prop-${Date.now()}`,
    tenant_id: tenantId,
    title: payload.title,
    description: payload.description || null,
    price: payload.price ?? null,
    area: payload.area || null,
    status: payload.status || "draft",
    bedrooms: payload.bedrooms ?? null,
    bathrooms: payload.bathrooms ?? null,
    has_gas: payload.has_gas ?? null,
    has_electricity: payload.has_electricity ?? null,
    utility_issues: payload.utility_issues || null,
    custom_fields: payload.custom_fields || {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  inMemoryProperties.unshift(created);
  return created;
}

export async function updatePropertyMock(
  propertyId: string,
  payload: PropertyUpdateRequest
): Promise<PropertyResponse> {
  const index = inMemoryProperties.findIndex((p) => p.id === propertyId);
  if (index === -1) throw new Error(`Property ${propertyId} not found`);
  const updated: PropertyResponse = {
    ...inMemoryProperties[index],
    ...payload,
    custom_fields: {
      ...inMemoryProperties[index].custom_fields,
      ...(payload.custom_fields || {}),
    },
    updated_at: new Date().toISOString(),
  };
  inMemoryProperties[index] = updated;
  return updated;
}

export async function deletePropertyMock(
  propertyId: string
): Promise<{ success: boolean; message: string }> {
  inMemoryProperties = inMemoryProperties.filter((p) => p.id !== propertyId);
  return { success: true, message: `Property ${propertyId} deleted successfully.` };
}
