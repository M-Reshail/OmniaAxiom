import { z } from "zod";

export const PROPERTY_STATUS_VALUES = ["draft", "available", "reserved", "sold"] as const;
export type PropertyStatus = (typeof PROPERTY_STATUS_VALUES)[number] | string;

export const PropertyResponseSchema = z.object({
  id: z.string(),
  tenant_id: z.string(),
  title: z.string(),
  description: z.string().nullable().optional(),
  price: z.number().nullable().optional(),
  area: z.string().nullable().optional(),
  status: z.string().default("draft"),
  bedrooms: z.number().nullable().optional(),
  bathrooms: z.number().nullable().optional(),
  has_gas: z.boolean().nullable().optional(),
  has_electricity: z.boolean().nullable().optional(),
  utility_issues: z.string().nullable().optional(),
  custom_fields: z.record(z.string(), z.any()).default({}),
  created_at: z.string().nullable().optional(),
  updated_at: z.string().nullable().optional(),
});

export const PropertiesListSchema = z.array(PropertyResponseSchema);

export const PropertyCreateRequestSchema = z.object({
  title: z.string().min(1).max(500),
  price: z.number().optional().nullable(),
  area: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  status: z.string().default("draft"),
  bedrooms: z.number().int().min(0).optional().nullable(),
  bathrooms: z.number().int().min(0).optional().nullable(),
  has_gas: z.boolean().optional().nullable(),
  has_electricity: z.boolean().optional().nullable(),
  utility_issues: z.string().optional().nullable(),
  custom_fields: z.record(z.string(), z.any()).default({}),
});

export const PropertyUpdateRequestSchema = z.object({
  title: z.string().optional(),
  price: z.number().optional().nullable(),
  area: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  status: z.string().optional(),
  bedrooms: z.number().int().min(0).optional().nullable(),
  bathrooms: z.number().int().min(0).optional().nullable(),
  has_gas: z.boolean().optional().nullable(),
  has_electricity: z.boolean().optional().nullable(),
  utility_issues: z.string().optional().nullable(),
  custom_fields: z.record(z.string(), z.any()).optional(),
});

export const PropertyPendingApprovalSchema = z
  .object({
    status: z.string().optional(),
    state: z.string().optional(),
    approval_code: z.string(),
    message: z.string().default("Held for owner approval."),
    property: PropertyResponseSchema.nullable().optional(),
  })
  .refine(
    (v) => v.status === "pending_approval" || v.state === "pending_approval",
    "Expected status or state to be 'pending_approval'"
  );

export type PropertyResponse = z.infer<typeof PropertyResponseSchema>;
export type PropertyPendingApproval = z.infer<typeof PropertyPendingApprovalSchema>;
export type PropertyWriteResponse = PropertyResponse | PropertyPendingApproval;
export type PropertyDeleteResponse = {
  success?: boolean;
  status?: string;
  state?: string;
  approval_code?: string;
  message: string;
  property?: PropertyResponse | null;
};
export type PropertyCreateRequest = z.infer<typeof PropertyCreateRequestSchema>;
export type PropertyUpdateRequest = z.infer<typeof PropertyUpdateRequestSchema>;

export function isPendingApprovalResponse(res: unknown): res is PropertyPendingApproval {
  return Boolean(
    res &&
      typeof res === "object" &&
      ((res as any).status === "pending_approval" || (res as any).state === "pending_approval") &&
      typeof (res as any).approval_code === "string"
  );
}

export interface UIPropertyItem extends PropertyResponse {
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}
