import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  fetchUserPreferenceReal,
  deleteUserPreferenceReal,
  fetchConversationSummariesReal,
} from "./memory/real";
import { updateFieldReal, deleteFieldReal } from "./fields/real";
import { fetchBookingIcsReal, getBookingIcsDownloadUrl } from "./calendar/real";
import { fetchPropertiesReal, createPropertyReal } from "./properties/real";
import { isPendingApprovalResponse } from "./properties/schema";
import { fetchApprovalsReal, decideApprovalReal } from "./approvals/real";
import { fetchWorkspaceNumbersReal, inviteWorkspaceNumberReal } from "./team/real";
import { fetchVerificationReal, submitVerificationReal } from "./verification/real";
import { fetchVisitsMock, updateVisitMock } from "./visits/mock";
import { fetchApprovalsMock, decideApprovalMock } from "./approvals/mock";
import { fetchDocumentsMock, toggleDocumentStatusMock } from "./documents/mock";
import { fetchTeamMembersMock, updateTeamMemberRoleMock, inviteTeamMemberMock } from "./team/mock";
import { createFieldMock, updateFieldMock, deleteFieldMock } from "./fields/mock";
import { createPropertyMock, updatePropertyMock, deletePropertyMock } from "./properties/mock";

describe("API Contract & Mock CRUD Tests", () => {
  beforeEach(() => {
    vi.stubGlobal("window", {
      location: { origin: "http://127.0.0.1:3000" },
      dispatchEvent: vi.fn(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("memory real clients call JWT-scoped paths without tenant_id in path", async () => {
    const urls: string[] = [];
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      urls.push(input.toString());
      return {
        ok: true,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          success: true,
          data: {
            tenant_id: "t-1",
            sender_phone: "+923001234567",
            preference: "5 marla plot",
            last_updated: null,
            status: "deactivated",
            summaries: [],
          },
        }),
      } as Response;
    });
    vi.stubGlobal("fetch", mockFetch);

    const pref = await fetchUserPreferenceReal("+923001234567");
    expect(pref.preference).toBe("5 marla plot");
    const del = await deleteUserPreferenceReal("+923001234567");
    expect(del.status).toBe("deactivated");
    const sums = await fetchConversationSummariesReal("+923001234567", 5);
    expect(sums.summaries).toEqual([]);

    expect(urls[0]).toContain("/api/backend/v1/memory/preferences/%2B923001234567");
    expect(urls[1]).toContain("/api/backend/v1/memory/preferences/%2B923001234567");
    expect(urls[2]).toContain("/api/backend/v1/memory/conversations/%2B923001234567");
    expect(urls[2]).toContain("limit=5");
  });

  it("calendar real client uses signed booking token endpoint", async () => {
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      expect(input.toString()).toContain("/api/backend/v1/calendar/bookings/hmac-tok-1.ics");
      return {
        ok: true,
        headers: new Headers({ "content-type": "text/calendar" }),
        text: async () => "BEGIN:VCALENDAR\nVERSION:2.0\nEND:VCALENDAR",
      } as Response;
    });
    vi.stubGlobal("fetch", mockFetch);

    const ics = await fetchBookingIcsReal("hmac-tok-1");
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(getBookingIcsDownloadUrl("hmac-tok-1")).toBe(
      "/api/backend/v1/calendar/bookings/hmac-tok-1.ics"
    );
  });

  it("fields PATCH & DELETE match backend response shapes", async () => {
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method === "PATCH") {
        return {
          ok: true,
          headers: new Headers({ "content-type": "application/json" }),
          json: async () => ({
            id: "f-1",
            tenant_id: "t-1",
            domain: "real_estate",
            entity_type: "property",
            name: "facing",
            label: "Park Facing",
            field_type: "boolean",
            is_required: false,
            is_system: false,
            options: [],
            validation_rules: {},
            default_value: null,
            display_order: 5,
          }),
        } as Response;
      }
      return {
        ok: true,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({ success: true, message: "Field deleted" }),
      } as Response;
    });
    vi.stubGlobal("fetch", mockFetch);

    const updated = await updateFieldReal("f-1", { label: "Park Facing" });
    expect(updated.label).toBe("Park Facing");

    const deleted = await deleteFieldReal("f-1");
    expect(deleted.success).toBe(true);
  });

  it("fetchPropertiesReal with status='all' queries and deduplicates all 4 lifecycle statuses", async () => {
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(input.toString());
      const st = url.searchParams.get("status") || "available";
      return {
        ok: true,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => [
          {
            id: `p-${st}`,
            tenant_id: "t-1",
            title: `Property ${st}`,
            status: st,
            custom_fields: {},
            created_at: "2026-11-27T10:00:00Z",
          },
        ],
      } as Response;
    });
    vi.stubGlobal("fetch", mockFetch);

    const list = await fetchPropertiesReal({ status: "all" });
    expect(list.map((p) => p.status).sort()).toEqual(["available", "draft", "reserved", "sold"]);
  });

  it("mock CRUD stores support full create/update/delete lifecycles", async () => {
    const createdProp = await createPropertyMock({
      title: "Test Villa",
      price: 25000000,
      status: "draft",
      custom_fields: { block: "A" },
    });
    const updatedProp = await updatePropertyMock(createdProp.id, { status: "available" });
    expect(updatedProp.status).toBe("available");
    const delProp = await deletePropertyMock(createdProp.id);
    expect(delProp.success).toBe(true);

    const createdField = await createFieldMock({
      name: "street_width",
      label: "Street Width",
      field_type: "number",
      domain: "real_estate",
      entity_type: "property",
      is_required: false,
      display_order: 9,
    });
    const updatedField = await updateFieldMock(createdField.id, { label: "Road Width (ft)" });
    expect(updatedField.label).toBe("Road Width (ft)");
    const delField = await deleteFieldMock(createdField.id);
    expect(delField.success).toBe(true);

    const visits = await fetchVisitsMock();
    expect(visits.length).toBeGreaterThan(0);
    const updatedVisit = await updateVisitMock(visits[0].id, { status: "rescheduled" });
    expect(updatedVisit.status).toBe("rescheduled");

    const approvals = await fetchApprovalsMock();
    const decided = await decideApprovalMock(approvals[0].id, "approved");
    expect(decided.status).toBe("approved");

    const docs = await fetchDocumentsMock();
    const toggledDoc = await toggleDocumentStatusMock(docs[0].id, "retired");
    expect(toggledDoc.status).toBe("retired");

    const team = await fetchTeamMembersMock();
    const updatedRole = await updateTeamMemberRoleMock(team[0].id, "dealer");
    expect(updatedRole.role).toBe("dealer");
    const invited = await inviteTeamMemberMock({
      display_name: "New Dealer",
      phone_number: "+923009998877",
      role: "dealer",
    });
    expect(invited.phone_number_normalized).toBe("+923009998877");
  });

  it("handles live approvals (/api/v1/approvals), PR #19 workspace/numbers, and 202 pending_approval", async () => {
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = input.toString();
      if (url.endsWith("/api/backend/v1/approvals")) {
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () =>
            JSON.stringify([
              {
                code: "AP-101",
                payload_type: "resource_update",
                summary: "Update 10 Marla Plot price",
                submitted_by_name: "Usman",
                created_at: "2026-12-01T10:00:00Z",
                expires_at: "2026-12-03T10:00:00Z",
              },
            ]),
        } as Response;
      }
      if (url.endsWith("/api/backend/v1/approvals/AP-101/approve")) {
        expect(init?.method).toBe("POST");
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () => JSON.stringify({ status: "approved", message: "Change applied." }),
        } as Response;
      }
      if (url.includes("/api/backend/v1/workspace/numbers") && (!init?.method || init.method === "GET")) {
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () =>
            JSON.stringify([
              {
                id: "num-1",
                phone_number: "+923001112233",
                role: "owner",
                label: "Primary",
                status: "active",
                is_primary: true,
                invite_expires_at: null,
              },
            ]),
        } as Response;
      }
      if (url.includes("/api/backend/v1/workspace/numbers") && init?.method === "POST") {
        return {
          ok: true,
          status: 201,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () =>
            JSON.stringify({
              number: {
                id: "num-2",
                phone_number: "+923007778899",
                role: "agent",
                label: "Ali Agent",
                status: "invited",
                is_primary: false,
                invite_expires_at: "2026-12-05T10:00:00Z",
              },
              join_code: "JOIN-77",
              join_message: "JOIN JOIN-77",
              join_link: "https://wa.me/923000000001?text=JOIN%20JOIN-77",
              instructions: "Send JOIN code",
            }),
        } as Response;
      }
      if (url.includes("/api/backend/v1/properties") && init?.method === "POST") {
        return {
          ok: true,
          status: 202,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () =>
            JSON.stringify({
              status: "pending_approval",
              approval_code: "XYZ123",
              message: "Held for owner approval",
            }),
        } as Response;
      }
      throw new Error(`Unexpected URL ${url}`);
    });
    vi.stubGlobal("fetch", mockFetch);

    const pending = await fetchApprovalsReal();
    expect(pending[0].code).toBe("AP-101");
    expect(pending[0].property_title).toBe("Update 10 Marla Plot price");

    const approved = await decideApprovalReal("AP-101", "approved");
    expect(approved.status).toBe("approved");

    const nums = await fetchWorkspaceNumbersReal();
    expect(nums[0].is_primary).toBe(true);

    const inv = await inviteWorkspaceNumberReal({
      phone_number: "+923007778899",
      role: "agent",
      label: "Ali Agent",
    });
    expect(inv.join_code).toBe("JOIN-77");

    const propRes = await createPropertyReal({
      title: "Agent Draft Plot",
      price: 15000000,
      status: "draft",
      custom_fields: {},
    });
    expect(isPendingApprovalResponse(propRes)).toBe(true);
    if (isPendingApprovalResponse(propRes)) {
      expect(propRes.approval_code).toBe("XYZ123");
    }
  });

  it("handles PR #20 CNIC verification GET & multipart FormData POST without forcing application/json", async () => {
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = input.toString();
      if (url.endsWith("/api/backend/v1/workspace/verification") && (!init?.method || init.method === "GET")) {
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () =>
            JSON.stringify({
              workspace_status: "unverified",
              id: null,
              status: null,
              reason: null,
              document_type: "cnic",
              number_last4: null,
              submitted_at: null,
              decided_at: null,
              photos: 0,
              personal_data_deleted: false,
            }),
        } as Response;
      }
      if (url.endsWith("/api/backend/v1/workspace/verification") && init?.method === "POST") {
        const hdrs = (init?.headers || {}) as Record<string, string>;
        expect(hdrs["Content-Type"]).toBeUndefined();
        expect(init?.body).toBeInstanceOf(FormData);
        return {
          ok: true,
          status: 201,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () =>
            JSON.stringify({
              workspace_status: "pending",
              id: "ver-1",
              status: "pending",
              reason: null,
              document_type: "cnic",
              number_last4: "0001",
              submitted_at: "2026-12-02T15:00:00Z",
              decided_at: null,
              photos: 2,
              personal_data_deleted: false,
            }),
        } as Response;
      }
      throw new Error(`Unexpected URL ${url}`);
    });
    vi.stubGlobal("fetch", mockFetch);

    const status = await fetchVerificationReal();
    expect(status.workspace_status).toBe("unverified");

    const fakeFront = new File([new Uint8Array([0xff, 0xd8, 0xff])], "front.jpg", { type: "image/jpeg" });
    const fakeBack = new File([new Uint8Array([0xff, 0xd8, 0xff])], "back.jpg", { type: "image/jpeg" });
    const submitted = await submitVerificationReal({
      cnic_number: "12345-1234567-1",
      cnic_front: fakeFront,
      cnic_back: fakeBack,
    });
    expect(submitted.workspace_status).toBe("pending");
    expect(submitted.number_last4).toBe("0001");
  });
});
