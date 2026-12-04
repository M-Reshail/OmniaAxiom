import { HealthResponse } from "./schema";

export async function fetchHealthMock(): Promise<HealthResponse> {
  return {
    status: "ok",
    service: "OmniAxiom Standalone Mock Engine",
  };
}

