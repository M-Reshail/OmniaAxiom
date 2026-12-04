import { HealthResponse, UIHealthStatus } from "./schema";
import { SourceStatus } from "../client";

export function adaptHealthResponse(raw: HealthResponse, source: SourceStatus): UIHealthStatus {
  return {
    isHealthy: raw.status === "ok",
    statusText: raw.status,
    serviceName: raw.service,
    source,
  };
}

