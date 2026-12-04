import { ActivityLogItem } from "./schema";

export const MOCK_ACTIVITY_DATA: ActivityLogItem[] = [
  {
    id: "act-01",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    domain: "real_estate",
    event_type: "listing_created",
    actor: "+92 300 1234567",
    actor_role: "dealer",
    description: "Added 10 Marla Commercial Plot in DHA Phase 5 (PKR 4.5 Cr)",
    timestamp: "2m ago",
    latency_ms: 184,
    status: "success",
    payload_summary: "{ area: 'DHA Phase 5', price: 45000000, size: '10 Marla' }",
  },
  {
    id: "act-02",
    tenant_id: "22222222-2222-2222-2222-222222222222",
    domain: "wholesale",
    event_type: "order_placed",
    actor: "+92 321 9876543",
    actor_role: "buyer",
    description: "Wholesale Order #W-4102 for 200 bottles Pepsi 1.5L recorded",
    timestamp: "12m ago",
    latency_ms: 215,
    status: "success",
    payload_summary: "{ sku: 'PEPSI-1.5L', qty: 200, total_pkr: 38000 }",
  },
  {
    id: "act-03",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    domain: "real_estate",
    event_type: "visit_booked",
    actor: "+92 333 7654321",
    actor_role: "buyer",
    description: "Site visit confirmed for DHA Phase 6 Designer Villa on Saturday 11:00 AM",
    timestamp: "35m ago",
    latency_ms: 198,
    status: "success",
    payload_summary: "{ visit_time: '2026-11-02T11:00:00Z', dealer: 'Tariq Mehmood' }",
  },
  {
    id: "act-04",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    domain: "real_estate",
    event_type: "schema_modified",
    actor: "System Administrator",
    actor_role: "admin",
    description: "Added custom schema field 'possession_status' to Real Estate",
    timestamp: "1h ago",
    status: "success",
  },
];

export async function fetchActivityLogsMock(): Promise<ActivityLogItem[]> {
  return MOCK_ACTIVITY_DATA;
}

