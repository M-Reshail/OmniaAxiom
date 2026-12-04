import { TenantItem } from "./schema";

export const MOCK_TENANTS_DATA: TenantItem[] = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    name: "Apex Real Estate & Developments",
    slug: "apex-realty",
    primary_domain: "real_estate",
    status: "active",
    whatsapp_number: "+92 300 1234567",
    plan: "Enterprise Pro",
    monthly_usage_percent: 82,
    members_count: 14,
    created_at: "2026-01-15T00:00:00Z",
  },
  {
    id: "22222222-2222-2222-2222-222222222222",
    name: "Indus FMCG & Wholesale Distribution",
    slug: "indus-wholesale",
    primary_domain: "wholesale",
    status: "active",
    whatsapp_number: "+92 321 9876543",
    plan: "Wholesale Standard",
    monthly_usage_percent: 45,
    members_count: 8,
    created_at: "2026-02-01T00:00:00Z",
  },
  {
    id: "33333333-3333-3333-3333-333333333333",
    name: "Shifa Health Diagnostics",
    slug: "shifa-health",
    primary_domain: "healthcare",
    status: "active",
    whatsapp_number: "+92 333 4567890",
    plan: "Clinical Dedicated",
    monthly_usage_percent: 91,
    members_count: 22,
    created_at: "2026-03-10T00:00:00Z",
  },
  {
    id: "44444444-4444-4444-4444-444444444444",
    name: "Metro Auto Hub & Motors",
    slug: "metro-auto",
    primary_domain: "automotive",
    status: "pending",
    whatsapp_number: "+92 312 3456789",
    plan: "Growth",
    monthly_usage_percent: 18,
    members_count: 5,
    created_at: "2026-04-05T00:00:00Z",
  },
];

export async function fetchTenantsMock(): Promise<TenantItem[]> {
  return MOCK_TENANTS_DATA;
}

