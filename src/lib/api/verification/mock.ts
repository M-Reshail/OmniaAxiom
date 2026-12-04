import { SubmitVerificationInput, VerificationOut } from "./schema";

let mockVerificationState: VerificationOut = {
  workspace_status: "unverified",
  id: null,
  status: null,
  reason: null,
  document_type: "cnic",
  number_last4: null,
  submitted_at: null,
  decided_at: null,
  photos: 0,
  personal_data_deleted: false,
};

export async function fetchVerificationMock(): Promise<VerificationOut> {
  return mockVerificationState;
}

export async function submitVerificationMock(
  input: SubmitVerificationInput
): Promise<VerificationOut> {
  const digits = input.cnic_number.replace(/\D/g, "");
  mockVerificationState = {
    workspace_status: "pending",
    id: `ver-demo-${Date.now()}`,
    status: "pending",
    reason: null,
    document_type: "cnic",
    number_last4: digits.slice(-4) || "0001",
    submitted_at: new Date().toISOString(),
    decided_at: null,
    photos: input.selfie_with_cnic ? 3 : 2,
    personal_data_deleted: false,
  };
  return mockVerificationState;
}
