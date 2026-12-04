import { HealthResponse, HealthResponseSchema } from "./schema";

export async function fetchHealthReal(): Promise<HealthResponse> {
  const base = typeof window !== "undefined" ? window.location.origin : "http://127.0.0.1:3000";
  const res = await fetch(`${base}/backend-health`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Health check returned ${res.status}: ${res.statusText}`);
  }

  const json = await res.json();
  return HealthResponseSchema.parse(json);
}

