import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  backendFetch,
  buildBackendUrl,
  clearStoredAuthSession,
  getStoredAccessToken,
  getStoredRefreshToken,
  isMockEnabled,
  setRuntimeDemoMode,
  setStoredAuthSession,
  unwrap,
} from "../client";
import {
  AuthResponseSchema,
  BusinessNumberRequestSchema,
  MeResponseSchema,
  RegisterRequestSchema,
} from "./schema";
import {
  createWorkspaceReal,
  fetchDomainsReal,
  fetchRequirementsReal,
  loginReal,
  logoutReal,
  pollWhatsappChallengeReal,
  refreshTokenReal,
  registerOwnerReal,
  startWhatsappSigninReal,
  updateProfileReal,
} from "./real";

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
  };
}

describe("Task 1: Auth Schemas, Bearer Flow, 401 Refresh & Mock Controls", () => {
  beforeEach(() => {
    const storage = createMemoryStorage();
    vi.stubGlobal("localStorage", storage);
    vi.stubGlobal("window", {
      location: { origin: "http://127.0.0.1:3000" },
      dispatchEvent: vi.fn(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("validates AuthResponseSchema and MeResponseSchema against backend payload shapes", () => {
    const sampleAuth = {
      access_token: "acc.jwt.token",
      refresh_token: "ref.jwt.token",
      token_type: "bearer",
      user: {
        id: "u-1",
        tenant_id: "t-1",
        email: "owner@example.com",
        phone_number: "+923001234567",
        full_name: "Ali Khan",
        role: "owner",
        is_active: true,
      },
      tenant: {
        id: "t-1",
        name: "Khan Estates",
        domain: "property",
        business_whatsapp_number: null,
        whatsapp_phone_number_id: null,
        whatsapp_setup_status: "pending_number_selection",
        is_active: true,
      },
      whatsapp_setup_status: "pending_number_selection",
      onboarding_prompt: {
        requires_business_number_confirmation: true,
        saved_owner_phone: "+923001234567",
        message: "Confirm business number",
      },
    };

    const parsedAuth = AuthResponseSchema.parse(sampleAuth);
    expect(parsedAuth.user?.role).toBe("owner");
    expect(parsedAuth.onboarding_prompt?.requires_business_number_confirmation).toBe(true);

    const parsedMe = MeResponseSchema.parse({
      user: sampleAuth.user,
      tenant: sampleAuth.tenant,
      whatsapp_setup_status: sampleAuth.whatsapp_setup_status,
      onboarding_prompt: sampleAuth.onboarding_prompt,
    });
    expect(parsedMe.tenant?.name).toBe("Khan Estates");
  });

  it("validates RegisterRequestSchema and BusinessNumberRequestSchema rules", () => {
    expect(() =>
      RegisterRequestSchema.parse({
        full_name: "Usman",
        agency_name: "Lahore Homes",
        email: "usman@example.com",
        phone_number: "+923001112233",
        password: "short",
      })
    ).toThrow();

    const validReg = RegisterRequestSchema.parse({
      full_name: "Usman",
      agency_name: "Lahore Homes",
      email: "usman@example.com",
      phone_number: "+923001112233",
      password: "securepassword123",
    });
    expect(validReg.domain).toBe("property");

    expect(() =>
      BusinessNumberRequestSchema.parse({
        use_same_as_owner_phone: false,
        custom_business_phone: "+923009998877",
        confirm_not_registered_on_whatsapp: true,
        whatsapp_phone_number_id: "abc-invalid",
      })
    ).toThrow();
  });

  it("omits tenant_id query parameter on /api/v1/auth/* and /api/v1/calendar/* endpoints", () => {
    expect(buildBackendUrl("/api/v1/auth/login")).not.toContain("tenant_id=");
    expect(buildBackendUrl("/api/v1/auth/me")).not.toContain("tenant_id=");
    expect(buildBackendUrl("/api/v1/calendar/bookings/signed-tok.ics")).not.toContain("tenant_id=");
  });

  it("attaches Bearer token from storage and skips auth on login/register", async () => {
    setStoredAuthSession({
      accessToken: "initial-access-token",
      refreshToken: "initial-refresh-token",
      tenantId: "11111111-1111-1111-1111-111111111111",
    });

    const calls: Array<{ url: string; authHeader: string | undefined }> = [];
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const headers = (init?.headers || {}) as Record<string, string>;
      calls.push({ url: input.toString(), authHeader: headers.Authorization });
      return {
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({
          access_token: "new-acc",
          refresh_token: "new-ref",
          token_type: "bearer",
          user: {
            id: "u1",
            tenant_id: "t1",
            email: "a@b.com",
            phone_number: "+923001234567",
            full_name: "Owner",
            role: "owner",
            is_active: true,
          },
          tenant: {
            id: "t1",
            name: "Agency",
            domain: "property",
            business_whatsapp_number: null,
            whatsapp_phone_number_id: null,
            whatsapp_setup_status: "pending_number_selection",
            is_active: true,
          },
          whatsapp_setup_status: "pending_number_selection",
        }),
      } as Response;
    });
    vi.stubGlobal("fetch", mockFetch);

    await backendFetch("/api/v1/auth/me");
    await loginReal({ email: "a@b.com", password: "password123" });
    await registerOwnerReal({
      full_name: "Owner",
      agency_name: "Agency",
      email: "a@b.com",
      phone_number: "+923001234567",
      password: "password123",
      domain: "property",
      confirm_not_on_whatsapp: false,
    });

    expect(calls[0].authHeader).toBe("Bearer initial-access-token");
    expect(calls[1].authHeader).toBeUndefined();
    expect(calls[2].authHeader).toBeUndefined();
  });

  it("refreshes expired token on 401 and retries original request once", async () => {
    setStoredAuthSession({
      accessToken: "expired-token",
      refreshToken: "valid-refresh-token",
      tenantId: "t-1",
    });

    let attempt = 0;
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = input.toString();
      const headers = (init?.headers || {}) as Record<string, string>;

      if (url.includes("/api/backend/v1/auth/refresh")) {
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "content-type": "application/json" }),
          json: async () => ({
            access_token: "fresh-access-token",
            refresh_token: "fresh-refresh-token",
            token_type: "bearer",
            tenant: { id: "t-1" },
          }),
        } as Response;
      }

      attempt += 1;
      if (attempt === 1) {
        expect(headers.Authorization).toBe("Bearer expired-token");
        return {
          ok: false,
          status: 401,
          statusText: "Unauthorized",
          headers: new Headers({ "content-type": "application/json" }),
          json: async () => ({ detail: "Token expired" }),
        } as Response;
      }

      expect(headers.Authorization).toBe("Bearer fresh-access-token");
      return {
        ok: true,
        status: 200,
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => [{ id: "p-1" }],
      } as Response;
    });
    vi.stubGlobal("fetch", mockFetch);

    const res = await backendFetch<Array<{ id: string }>>("/api/v1/properties");
    expect(res).toEqual([{ id: "p-1" }]);
    expect(getStoredAccessToken()).toBe("fresh-access-token");
    expect(getStoredRefreshToken()).toBe("fresh-refresh-token");
  });

  it("clears stored tokens when 401 refresh fails", async () => {
    setStoredAuthSession({
      accessToken: "expired-token",
      refreshToken: "bad-refresh-token",
      tenantId: "t-1",
    });

    const mockFetch = vi.fn(async () => {
      return {
        ok: false,
        status: 401,
        statusText: "Unauthorized",
        headers: new Headers({ "content-type": "application/json" }),
        json: async () => ({ detail: "Invalid refresh token" }),
      } as Response;
    });
    vi.stubGlobal("fetch", mockFetch);

    await expect(backendFetch("/api/v1/properties")).rejects.toThrow();
    expect(getStoredAccessToken()).toBeNull();
    expect(getStoredRefreshToken()).toBeNull();
    clearStoredAuthSession();
  });

  it("resolves isMockEnabled accurately with auth state and runtime demo toggle", () => {
    // Unauthenticated without runtime override: mounted auth endpoints default to demo
    expect(isMockEnabled("properties")).toBe(true);
    expect(isMockEnabled("fields")).toBe(true);
    expect(isMockEnabled("health")).toBe(false);

    // Authenticated: mounted auth endpoints switch to live automatically
    setStoredAuthSession({ accessToken: "jwt-tok", refreshToken: "ref-tok", tenantId: "t-1" });
    expect(isMockEnabled("properties")).toBe(false);
    expect(isMockEnabled("fields")).toBe(false);
    expect(isMockEnabled("memory")).toBe(false);
    expect(isMockEnabled("approvals")).toBe(false);
    expect(isMockEnabled("workspaces")).toBe(false);

    // Unmounted endpoints stay Demo even when authenticated
    expect(isMockEnabled("visits")).toBe(true);
    expect(isMockEnabled("conversations")).toBe(true);

    // Runtime demo override forces mounted auth endpoints back to Demo
    setRuntimeDemoMode(true);
    expect(isMockEnabled("properties")).toBe(true);
    expect(isMockEnabled("fields")).toBe(true);
    expect(isMockEnabled("approvals")).toBe(true);
    expect(isMockEnabled("health")).toBe(false);
  });

  it("unwrap preserves { success: true, message: ... } payloads without data field", () => {
    const deleteResp = unwrap<{ success: boolean; message: string }>({
      success: true,
      message: "Field deleted",
    });
    expect(deleteResp.success).toBe(true);
    expect(deleteResp.message).toBe("Field deleted");
  });

  it("handles nullable user/tenant in MeResponseSchema, WhatsApp start/poll, workspace switch, and 204 logout", async () => {
    const accountOnlyMe = MeResponseSchema.parse({
      account: {
        id: "acc-1",
        full_name: null,
        status: "active",
        has_password: false,
        identities: [{ kind: "phone", value: "+923001234567", verified: true }],
      },
      workspaces: [],
      user: null,
      tenant: null,
      whatsapp_setup_status: null,
      onboarding_prompt: null,
    });
    expect(accountOnlyMe.user).toBeNull();
    expect(accountOnlyMe.account?.identities[0]?.value).toBe("+923001234567");

    setStoredAuthSession({
      accessToken: "jwt-tok",
      refreshToken: "ref-tok",
      tenantId: "t-1",
    });

    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = input.toString();
      if (url.includes("/api/backend/v1/auth/start")) {
        return {
          ok: true,
          status: 202,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () =>
            JSON.stringify({
              challenge_id: "ch-1",
              challenge_secret: "sec-1",
              code: "123456",
              message: "LOGIN 123456",
              wa_link: "https://wa.me/923000000001?text=LOGIN%20123456",
              platform_number: "+923000000001",
              expires_in: 300,
              poll_interval: 2,
            }),
        } as Response;
      }
      if (url.includes("/api/backend/v1/auth/challenges/ch-1")) {
        const hdrs = (init?.headers || {}) as Record<string, string>;
        expect(hdrs["X-Challenge-Secret"]).toBe("sec-1");
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () =>
            JSON.stringify({
              status: "signed_in",
              is_new: true,
              auth: {
                access_token: "wa-acc",
                refresh_token: "wa-ref",
                token_type: "bearer",
                account: accountOnlyMe.account,
                workspaces: [],
                user: null,
                tenant: null,
              },
            }),
        } as Response;
      }
      if (url.includes("/api/backend/v1/auth/me/requirements")) {
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () =>
            JSON.stringify({
              requirements: [
                {
                  action: "create_workspace",
                  allowed: false,
                  missing: [{ field: "full_name", type: "string", message: "Add your name." }],
                  next_endpoint: "PATCH /api/v1/auth/me/profile",
                },
              ],
            }),
        } as Response;
      }
      if (url.includes("/api/backend/v1/auth/me/profile")) {
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () => JSON.stringify({ ...accountOnlyMe.account, full_name: "Reshail" }),
        } as Response;
      }
      if (url.includes("/api/backend/v1/domains")) {
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () => JSON.stringify([{ key: "property", display_name: "Real Estate" }]),
        } as Response;
      }
      if (url.includes("/api/backend/v1/workspaces")) {
        return {
          ok: true,
          status: 201,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () =>
            JSON.stringify({
              access_token: "ws-acc",
              refresh_token: "ws-ref",
              token_type: "bearer",
              workspaces: [
                { id: "t-2", name: "Omni Realty", domain: "property", kind: "business", role: "owner" },
              ],
              tenant: {
                id: "t-2",
                name: "Omni Realty",
                domain: "property",
                business_whatsapp_number: null,
                whatsapp_phone_number_id: null,
                whatsapp_setup_status: "pending_number_selection",
                is_active: true,
              },
              user: {
                id: "u-2",
                tenant_id: "t-2",
                email: null,
                phone_number: "+923001234567",
                full_name: "Reshail",
                role: "owner",
                is_active: true,
              },
              whatsapp_setup_status: "pending_number_selection",
            }),
        } as Response;
      }
      if (url.includes("/api/backend/v1/auth/refresh")) {
        expect(JSON.parse(String(init?.body))).toEqual({ refresh_token: "ws-ref", tenant_id: "t-2" });
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () =>
            JSON.stringify({
              access_token: "sw-acc",
              refresh_token: "sw-ref",
              token_type: "bearer",
            }),
        } as Response;
      }
      if (url.includes("/api/backend/v1/auth/logout")) {
        return {
          ok: true,
          status: 204,
          headers: new Headers(),
          text: async () => "",
        } as Response;
      }
      throw new Error(`Unexpected URL ${url}`);
    });
    vi.stubGlobal("fetch", mockFetch);

    const start = await startWhatsappSigninReal({ phone_number: "+923001234567" });
    expect(start.code).toBe("123456");

    const polled = await pollWhatsappChallengeReal("ch-1", "sec-1");
    expect(polled.status).toBe("signed_in");
    expect(polled.is_new).toBe(true);

    const reqs = await fetchRequirementsReal("create_workspace");
    expect(reqs.requirements[0].allowed).toBe(false);

    const profile = await updateProfileReal({ full_name: "Reshail" });
    expect(profile.full_name).toBe("Reshail");

    const domains = await fetchDomainsReal();
    expect(domains[0].key).toBe("property");

    const createdWs = await createWorkspaceReal({ name: "Omni Realty", domain: "property", kind: "business" });
    expect(createdWs.tenant?.id).toBe("t-2");

    const switched = await refreshTokenReal("ws-ref", "t-2");
    expect(switched.access_token).toBe("sw-acc");

    await expect(logoutReal("sw-ref")).resolves.toBeUndefined();
  });

  it("handles Phase 2 Envelope, ErrorEnvelope, S1 ACCOUNT_PASSWORD_REQUIRED headers/params, and enveloped 401 refresh", async () => {
    setStoredAuthSession({
      accessToken: "expired-p2",
      refreshToken: "refresh-p2",
      tenantId: "t-p2",
    });

    const seenCalls: Array<{ url: string; headers: Record<string, string> }> = [];
    let attempt = 0;

    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = input.toString();
      const hdrs = (init?.headers || {}) as Record<string, string>;
      seenCalls.push({ url, headers: hdrs });

      if (url.includes("/api/backend/v1/auth/challenges/ch-s1")) {
        if (hdrs["X-Account-Password"] === "wrong-pass") {
          return {
            ok: false,
            status: 401,
            statusText: "Unauthorized",
            headers: new Headers({ "content-type": "application/json", "X-Request-ID": "req-s1-err" }),
            json: async () => ({
              status: "error",
              message: "Invalid credentials.",
              data: null,
              error: { code: "INVALID_CREDENTIALS", details: [] },
              meta: { request_id: "req-s1-err" },
            }),
          } as Response;
        }
        if (hdrs["X-Account-Password"] === "right-pass" || url.includes("new_account=true")) {
          return {
            ok: true,
            status: 200,
            headers: new Headers({ "content-type": "application/json" }),
            text: async () =>
              JSON.stringify({
                status: "success",
                message: "Signed in.",
                data: {
                  status: "signed_in",
                  is_new: url.includes("new_account=true"),
                  auth: {
                    access_token: "p2-acc",
                    refresh_token: "p2-ref",
                    token_type: "bearer",
                    workspaces: [],
                    user: null,
                    tenant: null,
                  },
                },
                meta: { request_id: "req-s1-ok" },
              }),
          } as Response;
        }
        return {
          ok: false,
          status: 409,
          statusText: "Conflict",
          headers: new Headers({ "content-type": "application/json" }),
          json: async () => ({
            status: "error",
            message: "Account password required.",
            data: null,
            error: { code: "ACCOUNT_PASSWORD_REQUIRED", details: [] },
            meta: { request_id: "req-409" },
          }),
        } as Response;
      }

      if (url.includes("/api/backend/v1/auth/refresh")) {
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "content-type": "application/json" }),
          json: async () => ({
            status: "success",
            message: "",
            data: {
              access_token: "p2-fresh-acc",
              refresh_token: "p2-fresh-ref",
              token_type: "bearer",
              tenant: { id: "t-p2" },
            },
            meta: { request_id: "req-ref" },
          }),
        } as Response;
      }

      if (url.includes("/api/backend/v1/workspace/numbers")) {
        attempt += 1;
        if (attempt === 1) {
          return {
            ok: false,
            status: 401,
            statusText: "Unauthorized",
            headers: new Headers({ "content-type": "application/json" }),
            json: async () => ({
              status: "error",
              message: "Not authenticated",
              data: null,
              error: { code: "NOT_AUTHENTICATED", details: [] },
              meta: { request_id: "req-401" },
            }),
          } as Response;
        }
        expect(hdrs.Authorization).toBe("Bearer p2-fresh-acc");
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () =>
            JSON.stringify({
              status: "success",
              message: "",
              data: [],
              meta: { total: 0, request_id: "req-nums" },
            }),
        } as Response;
      }

      if (url.includes("/api/backend/v1/admin/workspaces/t-p2/whatsapp-channel")) {
        expect(url).not.toContain("tenant_id=");
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "content-type": "application/json" }),
          text: async () => JSON.stringify({ status: "success", message: "Bound", data: {}, meta: {} }),
        } as Response;
      }

      throw new Error(`Unexpected URL ${url}`);
    });
    vi.stubGlobal("fetch", mockFetch);

    // 1. 409 ACCOUNT_PASSWORD_REQUIRED preserves error_code
    await expect(pollWhatsappChallengeReal("ch-s1", "sec-s1")).rejects.toMatchObject({
      status: 409,
      error_code: "ACCOUNT_PASSWORD_REQUIRED",
    });

    // 2. Wrong password returns 401 INVALID_CREDENTIALS with request_id
    await expect(
      pollWhatsappChallengeReal("ch-s1", "sec-s1", { accountPassword: "wrong-pass" })
    ).rejects.toMatchObject({
      status: 401,
      error_code: "INVALID_CREDENTIALS",
      request_id: "req-s1-err",
    });

    // 3. Correct password unwraps Phase 2 Envelope
    const withPass = await pollWhatsappChallengeReal("ch-s1", "sec-s1", {
      accountPassword: "right-pass",
    });
    expect(withPass.status).toBe("signed_in");
    expect(withPass.auth?.access_token).toBe("p2-acc");

    // 4. ?new_account=true creates new account cleanly
    const newAcc = await pollWhatsappChallengeReal("ch-s1", "sec-s1", { newAccount: true });
    expect(newAcc.is_new).toBe(true);
    expect(seenCalls.some((c) => c.url.includes("new_account=true"))).toBe(true);

    // 5. Phase 2 enveloped 401 refresh unwraps data.access_token and retries
    const numbers = await backendFetch<any[]>("/api/v1/workspace/numbers");
    expect(numbers).toEqual([]);
    expect(getStoredAccessToken()).toBe("p2-fresh-acc");

    // 6. Admin endpoints omit ?tenant_id= query param
    expect(buildBackendUrl("/api/v1/admin/workspaces/t-p2/whatsapp-channel")).not.toContain(
      "tenant_id="
    );
  });
});
