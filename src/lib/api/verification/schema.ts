import { z } from "zod";
import { SourceStatus } from "../client";

export const VerificationOutSchema = z.object({
  workspace_status: z.enum(["unverified", "pending", "verified", "rejected"]).or(z.string()),
  id: z.string().nullable().optional(),
  status: z.string().nullable().optional(),
  reason: z.string().nullable().optional(),
  document_type: z.string().nullable().optional(),
  number_last4: z.string().nullable().optional(),
  submitted_at: z.string().nullable().optional(),
  decided_at: z.string().nullable().optional(),
  photos: z.number().default(0),
  personal_data_deleted: z.boolean().default(false),
});

export type VerificationOut = z.infer<typeof VerificationOutSchema>;

export interface UIVerificationOut extends VerificationOut {
  source: SourceStatus;
}

export interface SubmitVerificationInput {
  cnic_number: string;
  cnic_front: File;
  cnic_back: File;
  selfie_with_cnic?: File | null;
}
