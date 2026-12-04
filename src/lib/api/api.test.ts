import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "fs";
import path from "path";
import { z, ZodError } from "zod";

// Clients
import { buildBackendUrl, getTenantId } from "./client";
import { fetchHealthReal } from "./health/real";
import { HealthResponseSchema } from "./health/schema";
import {
  fetchMemoryMetricsReal,
  fetchUserPreferenceReal,
  fetchConversationSummariesReal,
} from "./memory/real";
import {
  MemoryMetricsResponseSchema,
  UserPreferenceDataSchema,
  ConversationSummariesDataSchema,
} from "./memory/schema";
import { fetchVisitIcsReal, fetchBookingIcsReal } from "./calendar/real";
import { CalendarIcsResponseSchema } from "./calendar/schema";
import { fetchFieldsReal, createFieldReal, updateFieldReal, deleteFieldReal } from "./fields/real";
import { FieldDefinitionsListSchema, FieldDefinitionResponseSchema } from "./fields/schema";
import {
  fetchPropertiesReal,
  fetchPropertyByIdReal,
  createPropertyReal,
  updatePropertyReal,
  deletePropertyReal,
} from "./properties/real";
import { PropertiesListSchema, PropertyResponseSchema } from "./properties/schema";
import { extractIntentReal } from "./intent/real";
import { ExtractionDataSchema } from "./intent/schema";
import { fetchTenantsReal } from "./tenants/real";
import { fetchAgentsReal } from "./agents/real";
import { fetchConversationsReal } from "./conversations/real";
import { fetchActivityLogsReal } from "./activity/real";
import { fetchChannelConfigReal } from "./channels/real";
import { fetchVisitsReal } from "./visits/real";
import { fetchApprovalsReal } from "./approvals/real";
import { fetchDocumentsReal } from "./documents/real";
import { fetchTeamMembersReal } from "./team/real";
import { fetchDashboardMetricsReal } from "./dashboard/real";

describe("1. Tenant Parameter URL Assertion Tests", () => {
  const TEST_TENANT = "99999999-9999-9999-9999-999999999999";

  it("buildBackendUrl assigns tenant_id query param for tenant-scoped resources", () => {
    const fieldsUrl = buildBackendUrl("/api/v1/fields", { tenant_id: TEST_TENANT });
    expect(fieldsUrl).toContain(`tenant_id=${TEST_TENANT}`);

    const propertiesUrl = buildBackendUrl("/api/v1/properties", { tenant_id: TEST_TENANT });
    expect(propertiesUrl).toContain(`tenant_id=${TEST_TENANT}`);

    const intentUrl = buildBackendUrl("/api/v1/intent/extract", { tenant_id: TEST_TENANT });
    expect(intentUrl).toContain(`tenant_id=${TEST_TENANT}`);

    const defaultTenantUrl = buildBackendUrl("/api/v1/fields");
    expect(defaultTenantUrl).toContain(`tenant_id=${getTenantId()}`);
  });

  it("buildBackendUrl excludes tenant_id for JWT-derived memory endpoints and calendar links", () => {
    const prefUrl = buildBackendUrl("/api/v1/memory/preferences/%2B923001234567");
    expect(prefUrl).toContain("/api/backend/v1/memory/preferences/%2B923001234567");
    expect(prefUrl).not.toContain("tenant_id=");

    const convUrl = buildBackendUrl("/api/v1/memory/conversations/%2B923001234567");
    expect(convUrl).toContain("/api/backend/v1/memory/conversations/%2B923001234567");
    expect(convUrl).not.toContain("tenant_id=");

    const calUrl = buildBackendUrl("/api/v1/calendar/bookings/tok-123.ics");
    expect(calUrl).toContain("/api/backend/v1/calendar/bookings/tok-123.ics");
    expect(calUrl).not.toContain("tenant_id=");
  });

  it("buildBackendUrl excludes tenant_id for system-level /health and /memory/metrics", () => {
    const healthUrl = buildBackendUrl("/health");
    expect(healthUrl).not.toContain("tenant_id");

    const memoryMetricsUrl = buildBackendUrl("/api/v1/memory/metrics");
    expect(memoryMetricsUrl).not.toContain("tenant_id");
  });

  it("asserts that real clients match backend endpoint contracts", async () => {
    const capturedUrls: string[] = [];
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const urlStr = input.toString();
      capturedUrls.push(urlStr);
      return {
        ok: true,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({ status: "ok", service: "PropAgent AI Backend", success: true, data: [] }),
        text: async () => "BEGIN:VCALENDAR\nEND:VCALENDAR",
      } as Response;
    });

    vi.stubGlobal("fetch", mockFetch);

    try { await fetchFieldsReal("real_estate", "property", TEST_TENANT); } catch {}
    try { await updateFieldReal("f-1", { label: "Updated" }, TEST_TENANT); } catch {}
    try { await deleteFieldReal("f-1", TEST_TENANT); } catch {}
    try { await fetchPropertiesReal({ tenantId: TEST_TENANT }); } catch {}
    try { await fetchPropertiesReal({ status: "all", tenantId: TEST_TENANT }); } catch {}
    try { await extractIntentReal({ text: "5 marla plot", domain: "real_estate" }, TEST_TENANT); } catch {}
    try { await fetchUserPreferenceReal("+923001234567"); } catch {}
    try { await fetchConversationSummariesReal("+923001234567"); } catch {}
    try { await fetchBookingIcsReal("signed-tok"); } catch {}
    try { await fetchVisitIcsReal("signed-tok"); } catch {}
    try { await fetchTenantsReal(); } catch {}
    try { await fetchAgentsReal(); } catch {}
    try { await fetchConversationsReal(); } catch {}
    try { await fetchActivityLogsReal(); } catch {}
    try { await fetchChannelConfigReal(); } catch {}
    try { await fetchVisitsReal(); } catch {}
    try { await fetchApprovalsReal(); } catch {}
    try { await fetchDocumentsReal(); } catch {}
    try { await fetchTeamMembersReal(); } catch {}
    try { await fetchDashboardMetricsReal(); } catch {}

    vi.unstubAllGlobals();

    expect(capturedUrls.some((u) => u.includes("/api/backend/v1/memory/preferences/%2B923001234567"))).toBe(true);
    expect(capturedUrls.some((u) => u.includes("/api/backend/v1/memory/conversations/%2B923001234567"))).toBe(true);
    expect(capturedUrls.some((u) => u.includes("/api/backend/v1/calendar/bookings/signed-tok.ics"))).toBe(true);
    // status="all" merges across draft, available, reserved, sold
    expect(capturedUrls.some((u) => u.includes("/api/backend/v1/properties") && u.includes("status=draft"))).toBe(true);
    expect(capturedUrls.some((u) => u.includes("/api/backend/v1/properties") && u.includes("status=available"))).toBe(true);
    expect(capturedUrls.some((u) => u.includes("/api/backend/v1/properties") && u.includes("status=sold"))).toBe(true);
  });
});

describe("2. Real Fixtures and Zod Validation Tests", () => {
  const fixturesDir = path.resolve(__dirname, "fixtures");

  it("real_health.json parses successfully with HealthResponseSchema", () => {
    const raw = JSON.parse(fs.readFileSync(path.join(fixturesDir, "real_health.json"), "utf8"));
    const parsed = HealthResponseSchema.parse(raw);
    expect(parsed.status).toBe("ok");
    expect(parsed.service).toBe("PropAgent AI Backend");
  });

  it("real_memory_metrics.json parses successfully with MemoryMetricsResponseSchema", () => {
    const raw = JSON.parse(fs.readFileSync(path.join(fixturesDir, "real_memory_metrics.json"), "utf8"));
    const parsed = MemoryMetricsResponseSchema.parse(raw);
    expect(parsed.service).toBe("hybrid_memory");
    expect(parsed.current_metrics.tokens_recent_messages).toBe(142);
    expect(parsed.current_metrics.tokens_durable_preferences).toBe(84);
    expect(parsed.current_metrics.total_tokens).toBe(271);
  });

  it("assumed fixtures parse without throwing", () => {
    const assumedDir = path.join(fixturesDir, "assumed");
    if (fs.existsSync(assumedDir)) {
      const fieldsRaw = JSON.parse(fs.readFileSync(path.join(assumedDir, "fields.json"), "utf8"));
      expect(FieldDefinitionsListSchema.parse(fieldsRaw).length).toBeGreaterThan(0);

      const propsRaw = JSON.parse(fs.readFileSync(path.join(assumedDir, "properties.json"), "utf8"));
      expect(PropertiesListSchema.parse(propsRaw).length).toBeGreaterThan(0);

      const intentRaw = JSON.parse(fs.readFileSync(path.join(assumedDir, "intent.json"), "utf8"));
      expect(ExtractionDataSchema.parse(intentRaw.data).action).toBe("search_properties");
    }
  });
});

describe("3. Schema Failure UX and Error Extraction Tests", () => {
  const TestSchema = z.object({
    id: z.string(),
    price: z.number(),
    nested: z.object({
      status: z.enum(["active", "archived"]),
    }),
  });

  it("extracts failing paths and violation messages on invalid backend response", () => {
    const invalidPayload = {
      id: 12345, // invalid type
      // price is missing
      nested: {
        status: "invalid_status", // invalid enum
      },
    };

    let caughtError: ZodError | null = null;
    try {
      TestSchema.parse(invalidPayload);
    } catch (err) {
      if (err instanceof ZodError) {
        caughtError = err;
      }
    }

    expect(caughtError).not.toBeNull();
    const failingPaths = (caughtError as ZodError).issues.map((i) => ({
      path: i.path.join("."),
      message: i.message,
    }));

    expect(failingPaths.some((p) => p.path === "id")).toBe(true);
    expect(failingPaths.some((p) => p.path === "price")).toBe(true);
    expect(failingPaths.some((p) => p.path === "nested.status")).toBe(true);
  });
});
