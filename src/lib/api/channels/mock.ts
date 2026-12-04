import { ChannelConfig } from "./schema";

let mockChannel: ChannelConfig = {
  id: "chan-001",
  tenant_id: "11111111-1111-1111-1111-111111111111",
  provider: "whatsapp_cloud",
  phone_number_id: "109876543210987",
  waba_id: "987654321098765",
  verify_token: "omniaxiom_verify_token_2026",
  display_phone_number: "+92 300 1234567",
  status: "connected",
  webhook_url: "https://api.omniaxiom.pk/api/v1/webhooks/whatsapp",
  last_webhook_received_at: new Date(Date.now() - 120000).toISOString(),
};

export async function fetchChannelConfigMock(): Promise<ChannelConfig> {
  return mockChannel;
}

export async function updateChannelConfigMock(
  payload: Partial<ChannelConfig>
): Promise<ChannelConfig> {
  mockChannel = { ...mockChannel, ...payload };
  return mockChannel;
}

