import { z } from "zod";

export const FieldDefinitionResponseSchema = z.object({
  id: z.string(),
  tenant_id: z.string(),
  domain: z.string(),
  entity_type: z.string(),
  name: z.string(),
  label: z.string(),
  field_type: z.string(),
  is_required: z.boolean(),
  is_system: z.boolean(),
  options: z.array(z.string()).default([]),
  validation_rules: z.record(z.string(), z.any()).default({}),
  default_value: z.any().nullable().default(null),
  display_order: z.number().default(0),
});

export const FieldDefinitionsListSchema = z.array(FieldDefinitionResponseSchema);

export const FieldTypeEnumSchema = z.enum([
  "text",
  "number",
  "boolean",
  "select",
  "multi_select",
  "reference",
  "date",
]);

export type FieldTypeChoice = z.infer<typeof FieldTypeEnumSchema>;

export const FieldDefinitionCreateSchema = z.object({
  name: z.string().min(1).max(100),
  label: z.string().min(1).max(255),
  field_type: FieldTypeEnumSchema.default("text"),
  domain: z.string().default("real_estate"),
  entity_type: z.string().default("property"),
  is_required: z.boolean().default(false),
  options: z.array(z.string()).optional(),
  validation_rules: z.record(z.string(), z.any()).optional(),
  default_value: z.any().optional(),
  display_order: z.number().default(0),
});

export const FieldDefinitionUpdateSchema = z.object({
  label: z.string().min(1).max(255).optional(),
  field_type: FieldTypeEnumSchema.optional(),
  is_required: z.boolean().optional(),
  options: z.array(z.string()).optional(),
  validation_rules: z.record(z.string(), z.any()).optional(),
  default_value: z.any().nullable().optional(),
  display_order: z.number().optional(),
});

export type FieldDefinitionResponse = z.infer<typeof FieldDefinitionResponseSchema>;
export type FieldDefinitionCreate = z.infer<typeof FieldDefinitionCreateSchema>;
export type FieldDefinitionUpdate = z.infer<typeof FieldDefinitionUpdateSchema>;

export interface UIFieldDefinition extends FieldDefinitionResponse {
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}
