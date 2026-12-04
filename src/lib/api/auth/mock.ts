import { AuthResponse, MeResponse, TenantOut } from "./schema";

const DEMO_TENANT: TenantOut = {
  id: "11111111-1111-1111-1111-111111111111",
  name: "Apex Real Estate & Developments",
  domain: "property",
  business_whatsapp_number: "+923001234567",
  whatsapp_phone_number_id: "109876543210987",
  whatsapp_setup_status: "connected",
  is_active: true,
};

export const DEMO_AUTH_ME: MeResponse = {
  account: {
    id: "acc-demo-001",
    full_name: "OmniAxiom Demo Owner",
    status: "active",
    has_password: true,
    identities: [
      { kind: "phone", value: "+923000000000", verified: true },
      { kind: "email", value: "owner@apexrealty.demo", verified: true },
    ],
  },
  workspaces: [
    {
      id: "11111111-1111-1111-1111-111111111111",
      name: "Apex Real Estate & Developments",
      domain: "property",
      kind: "business",
      role: "owner",
    },
  ],
  user: {
    id: "usr-demo-001",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    email: "owner@apexrealty.demo",
    phone_number: "+923000000000",
    full_name: "OmniAxiom Demo Owner",
    role: "owner",
    is_active: true,
  },
  tenant: DEMO_TENANT,
  whatsapp_setup_status: "connected",
  onboarding_prompt: null,
};

export function createDemoAuthResponse(): AuthResponse {
  return {
    access_token: "demo-access-token",
    refresh_token: "demo-refresh-token",
    token_type: "bearer",
    ...DEMO_AUTH_ME,
  };
}

export function createDemoTenantOut(overrides: Partial<TenantOut> = {}): TenantOut {
  return {
    ...DEMO_TENANT,
    ...overrides,
  };
}
