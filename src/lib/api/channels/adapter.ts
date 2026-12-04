import { ChannelConfig, UIChannelConfig } from "./schema";
import { SourceStatus } from "../client";

export function adaptChannelConfig(raw: ChannelConfig, source: SourceStatus): UIChannelConfig {
  return {
    ...raw,
    source,
  };
}

