import { backendFetch } from "../client";
import {
  SubmitVerificationInput,
  VerificationOut,
  VerificationOutSchema,
} from "./schema";

export async function fetchVerificationReal(): Promise<VerificationOut> {
  const data = await backendFetch<any>("/api/v1/workspace/verification");
  return VerificationOutSchema.parse(data);
}

export async function submitVerificationReal(
  input: SubmitVerificationInput
): Promise<VerificationOut> {
  const form = new FormData();
  form.append("cnic_number", input.cnic_number.trim());
  form.append("cnic_front", input.cnic_front);
  form.append("cnic_back", input.cnic_back);
  if (input.selfie_with_cnic) {
    form.append("selfie_with_cnic", input.selfie_with_cnic);
  }

  const data = await backendFetch<any>("/api/v1/workspace/verification", {
    method: "POST",
    body: form,
  });
  return VerificationOutSchema.parse(data);
}
