import { AIAgentItem } from "./schema";

export const MOCK_AGENTS_DATA: AIAgentItem[] = [
  {
    id: "ag-01",
    name: "Real Estate Property Matcher",
    role: "Lead Qualifier & Inventory Specialist",
    domain: "real_estate",
    status: "active",
    languages: ["Roman Urdu", "English", "Urdu"],
    accuracy_rate: 0.984,
    messages_processed: 1420,
    description: "Extracts property parameters (plot size, budget, area) and coordinates visits.",
  },
  {
    id: "ag-02",
    name: "Wholesale FMCG Order Bot",
    role: "Bulk Order & Inventory Clerk",
    domain: "wholesale",
    status: "active",
    languages: ["Roman Urdu", "English"],
    accuracy_rate: 0.971,
    messages_processed: 890,
    description: "Interprets wholesale orders, validates warehouse stock, and issues invoices.",
  },
  {
    id: "ag-03",
    name: "Clinical Triage & Appointment Bot",
    role: "Patient Intake Coordinator",
    domain: "healthcare",
    status: "idle",
    languages: ["Roman Urdu", "English"],
    accuracy_rate: 0.992,
    messages_processed: 430,
    description: "Captures patient symptoms, verifies consultant availability, and schedules visits.",
  },
  {
    id: "ag-04",
    name: "Automotive Fleet Agent",
    role: "Vehicle Inquiry Specialist",
    domain: "automotive",
    status: "idle",
    languages: ["Roman Urdu", "English"],
    accuracy_rate: 0.953,
    messages_processed: 280,
    description: "Matches car specs, mileage thresholds, and dealer inventory for test drives.",
  },
];

export async function fetchAgentsMock(): Promise<AIAgentItem[]> {
  return MOCK_AGENTS_DATA;
}

