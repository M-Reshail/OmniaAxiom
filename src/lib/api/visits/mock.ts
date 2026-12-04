import { VisitItem } from "./schema";

const MOCK_VISITS_DATA: VisitItem[] = [
  {
    id: "v-001",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    property_id: "prop-001",
    property_title: "10 Marla Commercial Plot - DHA Phase 5",
    buyer_name: "Muhammad Usman",
    buyer_phone_normalized: "+92 300 1234567",
    dealer_id: "usr-01",
    dealer_name: "Tariq Mehmood",
    visit_time: "2026-11-02T10:00:00Z",
    status: "scheduled",
    notes: "Buyer interested in fast token payment if plot boundaries match CDA map.",
    calendar_event_id: "cal-ev-101",
    ics_download_url: "/api/v1/calendar/visits/v-001.ics",
    created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: "v-002",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    property_id: "prop-002",
    property_title: "1 Kanal Designer Luxury Villa - Phase 6",
    buyer_name: "Kamran Akram",
    buyer_phone_normalized: "+92 333 7654321",
    dealer_id: "usr-02",
    dealer_name: "Zainab Bibi",
    visit_time: "2026-11-03T15:30:00Z",
    status: "scheduled",
    notes: "Requires basement tour and verification of solar net metering.",
    calendar_event_id: "cal-ev-102",
    ics_download_url: "/api/v1/calendar/visits/v-002.ics",
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: "v-003",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    property_id: "prop-003",
    property_title: "5 Marla Residential Plot - Bahria Town",
    buyer_name: "Farhan Saeed",
    buyer_phone_normalized: "+92 345 8899001",
    dealer_id: "usr-01",
    dealer_name: "Tariq Mehmood",
    visit_time: "2026-10-28T11:00:00Z",
    status: "completed",
    notes: "Site inspected; buyer requested bank loan pre-approval assistance.",
    calendar_event_id: "cal-ev-099",
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
];

let inMemoryVisits = [...MOCK_VISITS_DATA];

export async function fetchVisitsMock(status?: string): Promise<VisitItem[]> {
  if (!status) return inMemoryVisits;
  return inMemoryVisits.filter((v) => v.status === status);
}

export async function updateVisitMock(
  visitId: string,
  payload: Partial<VisitItem>
): Promise<VisitItem> {
  const idx = inMemoryVisits.findIndex((v) => v.id === visitId);
  if (idx === -1) throw new Error(`Visit ${visitId} not found`);
  inMemoryVisits[idx] = { ...inMemoryVisits[idx], ...payload };
  return inMemoryVisits[idx];
}

