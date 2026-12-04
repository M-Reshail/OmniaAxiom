import {
  PropertyItem,
  FieldDefinition,
  HybridMemoryMetrics,
  Tenant,
  DomainMeta,
  AIAgent,
  ConversationThread,
  ActivityLog,
} from "../types";
import {
  MOCK_PROPERTIES,
  MOCK_FIELDS,
  MOCK_MEMORY_METRICS,
  MOCK_TENANTS,
  MOCK_DOMAINS,
  MOCK_AGENTS,
  MOCK_CONVERSATIONS,
  MOCK_ACTIVITY,
} from "./mockData";

export interface ApiResponse<T> {
  data: T;
  isMock: boolean;
  status: "live" | "demo";
  error?: string;
}

const API_BASE = "/api/backend/v1";

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch("/backend-health", {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchProperties(
  forceDemo = false,
  tenantId?: string,
  domain = "real_estate"
): Promise<ApiResponse<PropertyItem[]>> {
  if (!forceDemo) {
    try {
      const url = `${API_BASE}/properties${tenantId ? `?tenant_id=${tenantId}` : ""}`;
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        return { data: json, isMock: false, status: "live" };
      }
    } catch {
      // Fall through to demo data
    }
  }

  return {
    data: MOCK_PROPERTIES,
    isMock: true,
    status: "demo",
  };
}

export async function createProperty(
  payload: Partial<PropertyItem>,
  forceDemo = false,
  tenantId?: string,
  domain = "real_estate"
): Promise<ApiResponse<PropertyItem>> {
  if (!forceDemo) {
    try {
      const url = `${API_BASE}/properties?domain=${domain}${tenantId ? `&tenant_id=${tenantId}` : ""}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const json = await res.json();
        return { data: json, isMock: false, status: "live" };
      }
    } catch {
      // Fall through to demo
    }
  }

  const newProp: PropertyItem = {
    id: `prop-${Date.now()}`,
    tenant_id: tenantId || "tn-001-apex",
    title: payload.title || "Untitled Listing",
    price: payload.price || 0,
    area: payload.area || "N/A",
    property_type: payload.property_type || "Plot",
    location: payload.location || "N/A",
    status: payload.status || "active",
    custom_fields: payload.custom_fields || {},
    created_at: new Date().toISOString(),
  };

  return {
    data: newProp,
    isMock: true,
    status: "demo",
  };
}

export async function fetchFieldDefinitions(
  forceDemo = false,
  domain = "real_estate",
  entityType = "property",
  tenantId?: string
): Promise<ApiResponse<FieldDefinition[]>> {
  if (!forceDemo) {
    try {
      const url = `${API_BASE}/fields?domain=${domain}&entity_type=${entityType}${
        tenantId ? `&tenant_id=${tenantId}` : ""
      }`;
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        return { data: json, isMock: false, status: "live" };
      }
    } catch {
      // Fall through
    }
  }

  return {
    data: MOCK_FIELDS.filter((f) => f.domain === domain),
    isMock: true,
    status: "demo",
  };
}

export async function createFieldDefinition(
  payload: Partial<FieldDefinition>,
  forceDemo = false,
  tenantId?: string
): Promise<ApiResponse<FieldDefinition>> {
  if (!forceDemo) {
    try {
      const url = `${API_BASE}/fields${tenantId ? `?tenant_id=${tenantId}` : ""}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const json = await res.json();
        return { data: json, isMock: false, status: "live" };
      }
    } catch {
      // Fall through
    }
  }

  const newField: FieldDefinition = {
    id: `f-${Date.now()}`,
    domain: payload.domain || "real_estate",
    entity_type: payload.entity_type || "property",
    name: payload.name || "custom_field",
    label: payload.label || "Custom Field",
    field_type: payload.field_type || "string",
    is_required: !!payload.is_required,
    is_system: false,
    display_order: payload.display_order || 99,
  };

  return {
    data: newField,
    isMock: true,
    status: "demo",
  };
}

export async function fetchMemoryMetrics(
  forceDemo = false
): Promise<ApiResponse<HybridMemoryMetrics>> {
  if (!forceDemo) {
    try {
      const res = await fetch(`${API_BASE}/memory/metrics`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          return { data: json.data, isMock: false, status: "live" };
        }
      }
    } catch {
      // Fall through
    }
  }

  return {
    data: MOCK_MEMORY_METRICS,
    isMock: true,
    status: "demo",
  };
}

export async function fetchTenants(): Promise<Tenant[]> {
  return MOCK_TENANTS;
}

export async function fetchDomains(): Promise<DomainMeta[]> {
  return MOCK_DOMAINS;
}

export async function fetchAgents(): Promise<AIAgent[]> {
  return MOCK_AGENTS;
}

export async function fetchConversations(): Promise<ConversationThread[]> {
  return MOCK_CONVERSATIONS;
}

export async function fetchActivityLogs(): Promise<ActivityLog[]> {
  return MOCK_ACTIVITY;
}

