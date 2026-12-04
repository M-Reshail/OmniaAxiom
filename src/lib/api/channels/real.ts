import { backendFetch } from "../client";
import { ChannelConfig, ChannelConfigSchema } from "./schema";

export async function fetchChannelConfigReal(): Promise<ChannelConfig> {
  const data = await backendFetch<any>("/api/v1/channels");
  return ChannelConfigSchema.parse(data);
}

export async function updateChannelConfigReal(
  payload: Partial<ChannelConfig>
): Promise<ChannelConfig> {
  const data = await backendFetch<any>("/api/v1/channels", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return ChannelConfigSchema.parse(data);
}

