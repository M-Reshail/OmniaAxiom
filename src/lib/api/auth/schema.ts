import { z } from "zod";

export const WhatsAppSetupStatusSchema = z.enum([
  "pending_number_selection",
  "confirmed_unregistered",
  "connected",
]);

export const UserOutSchema = z.object({
  id: z.string(),
  tenant_id: z.string(),
  email: z.string().nullable().optional(),
  phone_number: z.string(),
  full_name: z.string().nullable().optional(),
  role: z.string(),
  is_active: z.boolean(),
});

export const TenantOutSchema = z.object({
  id: z.string(),
  name: z.string(),
  domain: z.string(),
  business_whatsapp_number: z.string().nullable().optional(),
  whatsapp_phone_number_id: z.string().nullable().optional(),
  whatsapp_setup_status: z.string(),
  is_active: z.boolean(),
});

export const OnboardingPromptSchema = z.object({
  requires_business_number_confirmation: z.boolean(),
  saved_owner_phone: z.string(),
  message: z.string(),
});

export const IdentityOutSchema = z.object({
  kind: z.enum(["phone", "email"]),
  value: z.string(),
  verified: z.boolean(),
});

export const AccountOutSchema = z.object({
  id: z.string(),
  full_name: z.string().nullable().optional(),
  status: z.string(),
  has_password: z.boolean(),
  identities: z.array(IdentityOutSchema).default([]),
});

export const WorkspaceOutSchema = z.object({
  id: z.string(),
  name: z.string(),
  domain: z.string(),
  kind: z.string().default("business"),
  role: z.string(),
});

export const AuthResponseSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  token_type: z.literal("bearer").default("bearer"),
  account: AccountOutSchema.nullable().optional(),
  workspaces: z.array(WorkspaceOutSchema).default([]),
  user: UserOutSchema.nullable().optional(),
  tenant: TenantOutSchema.nullable().optional(),
  whatsapp_setup_status: z.string().nullable().optional(),
  onboarding_prompt: OnboardingPromptSchema.nullable().optional(),
});

export const MeResponseSchema = z.object({
  account: AccountOutSchema.nullable().optional(),
  workspaces: z.array(WorkspaceOutSchema).default([]),
  user: UserOutSchema.nullable().optional(),
  tenant: TenantOutSchema.nullable().optional(),
  whatsapp_setup_status: z.string().nullable().optional(),
  onboarding_prompt: OnboardingPromptSchema.nullable().optional(),
});

export const PhoneChangedResponseSchema = z.object({
  user: UserOutSchema,
  tenant: TenantOutSchema,
  ask_update_business_number: z.boolean(),
  message: z.string(),
});

export const RegisterRequestSchema = z.object({
  full_name: z.string().min(1).max(255),
  agency_name: z.string().min(1).max(255),
  email: z.string().email(),
  phone_number: z.string().min(7).max(32),
  password: z.string().min(8).max(256),
  domain: z.string().max(50).default("property"),
  use_as_business_number: z.boolean().nullable().optional(),
  business_whatsapp_number: z.string().max(32).nullable().optional(),
  confirm_not_on_whatsapp: z.boolean().default(false),
});

export const LoginRequestSchema = z.object({
  email: z.string().email().nullable().optional(),
  phone_number: z.string().max(32).nullable().optional(),
  password: z.string().min(1).max(256),
});

export const ChangePhoneRequestSchema = z.object({
  new_phone_number: z.string().min(7).max(32),
  current_password: z.string().min(1).max(256),
});

export const BusinessNumberRequestSchema = z.object({
  use_same_as_owner_phone: z.boolean(),
  custom_business_phone: z.string().max(32).nullable().optional(),
  confirm_not_registered_on_whatsapp: z.boolean(),
  whatsapp_phone_number_id: z
    .string()
    .regex(/^\d+$/, "Phone Number ID must contain digits only")
    .min(5)
    .max(100)
    .nullable()
    .optional(),
});

export const SigninStartRequestSchema = z.object({
  phone_number: z.string().min(7).max(32),
});

export const SigninStartResponseSchema = z.object({
  challenge_id: z.string(),
  challenge_secret: z.string(),
  code: z.string(),
  message: z.string(),
  wa_link: z.string(),
  platform_number: z.string(),
  expires_in: z.number(),
  poll_interval: z.number().default(2),
});

export const SigninStatusResponseSchema = z.object({
  status: z.enum(["pending", "signed_in"]),
  is_new: z.boolean().default(false),
  auth: AuthResponseSchema.nullable().optional(),
});

export const ProfileUpdateRequestSchema = z.object({
  full_name: z.string().min(1).max(255),
});

export const MissingOutSchema = z.object({
  field: z.string(),
  type: z.string(),
  message: z.string(),
});

export const RequirementOutSchema = z.object({
  action: z.string(),
  allowed: z.boolean(),
  missing: z.array(MissingOutSchema).default([]),
  next_endpoint: z.string().nullable().optional(),
});

export const RequirementsResponseSchema = z.object({
  requirements: z.array(RequirementOutSchema).default([]),
});

export const DomainOutSchema = z.object({
  key: z.string(),
  display_name: z.string(),
});

export const WorkspaceCreateRequestSchema = z.object({
  name: z.string().min(1).max(255),
  domain: z.string().min(1).max(50),
  kind: z.enum(["business", "individual"]).default("business"),
});

export type UserOut = z.infer<typeof UserOutSchema>;
export type TenantOut = z.infer<typeof TenantOutSchema>;
export type OnboardingPrompt = z.infer<typeof OnboardingPromptSchema>;
export type IdentityOut = z.infer<typeof IdentityOutSchema>;
export type AccountOut = z.infer<typeof AccountOutSchema>;
export type WorkspaceOut = z.infer<typeof WorkspaceOutSchema>;
export type AuthResponse = z.infer<typeof AuthResponseSchema>;
export type MeResponse = z.infer<typeof MeResponseSchema>;
export type PhoneChangedResponse = z.infer<typeof PhoneChangedResponseSchema>;
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type ChangePhoneRequest = z.infer<typeof ChangePhoneRequestSchema>;
export type BusinessNumberRequest = z.infer<typeof BusinessNumberRequestSchema>;
export type SigninStartRequest = z.infer<typeof SigninStartRequestSchema>;
export type SigninStartResponse = z.infer<typeof SigninStartResponseSchema>;
export type SigninStatusResponse = z.infer<typeof SigninStatusResponseSchema>;
export type ProfileUpdateRequest = z.infer<typeof ProfileUpdateRequestSchema>;
export type MissingOut = z.infer<typeof MissingOutSchema>;
export type RequirementOut = z.infer<typeof RequirementOutSchema>;
export type RequirementsResponse = z.infer<typeof RequirementsResponseSchema>;
export type DomainOut = z.infer<typeof DomainOutSchema>;
export type WorkspaceCreateRequest = z.infer<typeof WorkspaceCreateRequestSchema>;
