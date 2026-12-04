import { ApprovalItem } from "./schema";

const MOCK_APPROVALS_DATA: ApprovalItem[] = [
  {
    id: "appr-001",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    property_id: "prop-001",
    property_title: "10 Marla Commercial Plot - DHA Phase 5",
    change_type: "price_update",
    proposed_by_phone: "+92 300 1234567",
    proposed_by_name: "Muhammad Usman (Dealer)",
    status: "pending",
    diff: {
      price: {
        old_value: 45000000,
        new_value: 48000000,
      },
    },
    reason: "Owner increased demand following completion of commercial plaza opposite plot.",
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: "appr-002",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    property_id: "prop-003",
    property_title: "5 Marla Residential Plot - Bahria Town",
    change_type: "status_change",
    proposed_by_phone: "+92 345 8899001",
    proposed_by_name: "Tariq Mehmood (Operator)",
    status: "pending",
    diff: {
      status: {
        old_value: "draft",
        new_value: "active",
      },
    },
    reason: "Registry transfer papers verified with Bahria head office.",
    created_at: new Date(Date.now() - 3600000 * 18).toISOString(),
  },
];

let inMemoryApprovals = [...MOCK_APPROVALS_DATA];

export async function fetchApprovalsMock(): Promise<ApprovalItem[]> {
  return inMemoryApprovals;
}

export async function decideApprovalMock(
  approvalId: string,
  decision: "approved" | "rejected"
): Promise<ApprovalItem> {
  const idx = inMemoryApprovals.findIndex((a) => a.id === approvalId);
  if (idx === -1) throw new Error(`Approval ${approvalId} not found`);
  inMemoryApprovals[idx] = { ...inMemoryApprovals[idx], status: decision };
  return inMemoryApprovals[idx];
}

