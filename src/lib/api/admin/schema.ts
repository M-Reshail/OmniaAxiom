import { z } from "zod";
import { VerificationOutSchema } from "../verification/schema";

export const AdminQueueStatusSchema = z.enum(["pending", "verified", "rejected"]);
export type AdminQueueStatus = z.infer<typeof AdminQueueStatusSchema>;

export const AdminQueueItemSchema = z.object({
  id: z.string(),
  tenant_id: z.string(),
  workspace: z.string(),
  domain: z.string(),
  kind: z.string(),
  submitted_at: z.string(),
});

export const AdminPhotoSchema = z.object({
  index: z.number(),
  kind: z.string(),
  url: z.string(),
});

export const AdminVerificationDetailSchema = VerificationOutSchema.extend({
  tenant_id: z.string(),
  workspace: z.string(),
  domain: z.string(),
  cnic_number: z.string().nullable().optional(),
  photo_files: z.array(AdminPhotoSchema).default([]),
});

export const ChannelBindRequestSchema = z.object({
  whatsapp_phone_number_id: z
    .string()
    .regex(/^\d+$/, "Phone Number ID must contain digits only")
    .min(5)
    .max(100),
});

export type AdminQueueItem = z.infer<typeof AdminQueueItemSchema>;
export type AdminPhoto = z.infer<typeof AdminPhotoSchema>;
export type AdminVerificationDetail = z.infer<typeof AdminVerificationDetailSchema>;
export type ChannelBindRequest = z.infer<typeof ChannelBindRequestSchema>;
