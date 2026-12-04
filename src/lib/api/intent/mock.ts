import { ExtractionRequest, ExtractionData } from "./schema";

export async function extractIntentMock(payload: ExtractionRequest): Promise<ExtractionData> {
  const text = payload.text.toLowerCase();
  const filters: Record<string, any> = {};

  if (text.includes("dha")) filters.area = "DHA Lahore";
  if (text.includes("bahria")) filters.area = "Bahria Town";
  if (text.includes("5 marla")) filters.plot_size = "5 Marla";
  if (text.includes("10 marla")) filters.plot_size = "10 Marla";
  if (text.includes("1 kanal")) filters.plot_size = "1 Kanal";
  if (text.includes("plot")) filters.property_type = "Plot";
  if (text.includes("house") || text.includes("villa")) filters.property_type = "House";
  if (text.includes("2.5 cr") || text.includes("2.5 crore")) filters.max_price = 25000000;
  if (text.includes("1.5 cr") || text.includes("1.5 crore")) filters.max_price = 15000000;

  return {
    domain: payload.domain || "real_estate",
    action: text.includes("add") ? "create_property" : "search_properties",
    target_entity: "property",
    filters,
    provider: payload.provider || "ollama",
    latency_ms: 184.2,
    fallback_used: false,
    error: null,
  };
}

