/**
 * OmniAxiom Core API Client & Transport Layer
 *
 * Implements:
 * - Deterministic resource mocking via NEXT_PUBLIC_USE_MOCK_<RESOURCE> flags & runtime Demo toggle.
 * - JWT Bearer injection and single-flight 401 refresh retry (/api/v1/auth/refresh).
 * - Single unwrap() helper supporting {success, data, error, meta} envelope, raw arrays/objects, and text/calendar.
 * - Explicit tenant scoping synchronized with authenticated JWT tenant_id.
 * - Transparent proxying via Next.js rewrites to prevent CORS issues.
 */

export type SourceStatus = "Live" | "Demo" | "Blocked" | "Not exposed by backend";

export interface ApiResponse<T> {
  data: T;
  source: SourceStatus;
  isMock: boolean;
  error?: string;
  meta?: {
    request_id?: string;
    tenant_id?: string;
    timestamp?: string;
    total?: number;
    pagination?: PaginationMeta;
  };
}

export interface PaginationMeta {
  limit: number;
  offset: number;
  total: number;
  has_more: boolean;
}

export interface EnvelopeResult<T> {
  data: T;
  message: string;
  meta: {
    request_id?: string;
    tenant_id?: string;
    timestamp?: string;
    total?: number;
    pagination?: PaginationMeta;
    [key: string]: any;
  };
}

export const AUTH_TOKEN_KEY = "omniaxiom_auth_token";
export const REFRESH_TOKEN_KEY = "omniaxiom_refresh_token";
export const TENANT_ID_KEY = "omniaxiom_tenant_id";
export const DEMO_MODE_KEY = "omniaxiom_demo_mode";
export const AUTH_UPDATED_EVENT = "omniaxiom:auth-updated";
export const AUTH_EXPIRED_EVENT = "omniaxiom:auth-expired";

const MOUNTED_PUBLIC_RESOURCES = new Set(["health", "calendar", "auth", "domains"]);
const MOUNTED_AUTH_RESOURCES = new Set([
  "memory",
  "fields",
  "properties",
  "approvals",
  "workspaces",
  "numbers",
  "verification",
  "admin",
]);

const DEFAULT_MOCKS: Record<string, boolean> = {
  health: false,
  auth: false,
  domains: false,
  calendar: false,
  memory: false,
  fields: false,
  properties: false,
  approvals: false,
  workspaces: false,
  numbers: false,
  verification: false,
  admin: false,
  intent: true,
  dashboard: true,
  tenants: true,
  agents: true,
  conversations: true,
  activity: true,
  channels: true,
  visits: true,
  documents: true,
  team: true,
};

export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredAuthSession(params: {
  accessToken: string;
  refreshToken?: string | null;
  tenantId?: string | null;
}): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(AUTH_TOKEN_KEY, params.accessToken);
    if (params.refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, params.refreshToken);
    }
    if (params.tenantId) {
      localStorage.setItem(TENANT_ID_KEY, params.tenantId);
    }
  } catch {
    // ignore storage errors
  }
}

export function clearStoredAuthSession(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getRuntimeDemoMode(): boolean | null {
  if (typeof window === "undefined") return null;
  try {
    const val = localStorage.getItem(DEMO_MODE_KEY);
    if (val === "true") return true;
    if (val === "false") return false;
    return null;
  } catch {
    return null;
  }
}

export function setRuntimeDemoMode(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DEMO_MODE_KEY, enabled ? "true" : "false");
  } catch {
    // ignore storage errors
  }
}

/**
 * Check if a resource has a mounted REST endpoint on the FastAPI backend.
 */
export function isBackendMountedResource(resource: string): boolean {
  const key = resource.toLowerCase();
  return MOUNTED_PUBLIC_RESOURCES.has(key) || MOUNTED_AUTH_RESOURCES.has(key);
}

/**
 * Determine whether a resource should use mock data or live backend calls.
 * Priority:
 * 1. Explicit NEXT_PUBLIC_USE_MOCK_<RESOURCE> env var ("true" / "false")
 * 2. Unmounted resources default to true (Demo) unless overridden via env
 * 3. Runtime Demo toggle (omniaxiom_demo_mode in localStorage) for auth-protected mounted endpoints
 * 4. If no runtime override is set, auth-protected endpoints default to mock when unauthenticated,
 *    and live when authenticated (or in non-browser unit tests where default is mounted).
 */
export function isMockEnabled(resource: string): boolean {
  const key = resource.toLowerCase();
  const normalized = resource.toUpperCase().replace(/[^A-Z0-9_]/g, "_");
  const envKey = `NEXT_PUBLIC_USE_MOCK_${normalized}`;

  if (typeof process !== "undefined" && process.env) {
    const val = (process.env as Record<string, string | undefined>)[envKey];
    if (val === "true") return true;
    if (val === "false") return false;
  }

  // Unmounted endpoints always stay on Demo mocks unless explicitly opted out via env
  if (!isBackendMountedResource(key)) {
    return DEFAULT_MOCKS[key] ?? true;
  }

  // Public health, auth, and domain metadata endpoints stay live unless forced mock via env
  if (key === "health" || key === "auth" || key === "domains") {
    return DEFAULT_MOCKS[key] ?? false;
  }

  const runtimeDemo = getRuntimeDemoMode();
  if (runtimeDemo !== null) {
    return runtimeDemo;
  }

  // In browser without explicit runtime preference:
  // auth-protected mounted endpoints use Demo until signed in (prevents 401 flash on first load)
  if (typeof window !== "undefined" && MOUNTED_AUTH_RESOURCES.has(key)) {
    return !getStoredAccessToken();
  }

  return DEFAULT_MOCKS[key] ?? true;
}

/**
 * Get tenant ID. Uses authenticated tenant / persisted selection, falling back to env or demo ID.
 */
export function getTenantId(): string {
  if (typeof window !== "undefined") {
    try {
      const local = localStorage.getItem(TENANT_ID_KEY);
      if (local) return local;
    } catch {
      // ignore storage errors
    }
  }
  if (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_TENANT_ID) {
    return process.env.NEXT_PUBLIC_TENANT_ID;
  }
  return "11111111-1111-1111-1111-111111111111";
}

export function setTenantId(tenantId: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(TENANT_ID_KEY, tenantId);
  } catch {
    // ignore storage errors
  }
}

/**
 * Normalizes different backend response shapes:
 * 1. Phase 2 Envelope: { status: "success" | "error", message, data: T, meta?, error? }
 * 2. Legacy StandardResponse: { success: boolean, data?: T, error?, meta? }
 * 3. Raw JSON: Array [ ... ] or Object { ... }
 * 4. Text MIME: text/calendar, text/plain
 */
export function unwrap<T>(payload: any): T {
  if (payload === null || payload === undefined) {
    return payload as T;
  }

  if (typeof payload === "string") {
    return payload as unknown as T;
  }

  // Phase 2 Envelope
  if (typeof payload === "object" && payload.status === "success" && "data" in payload) {
    return payload.data as T;
  }

  if (typeof payload === "object" && payload.status === "error" && "error" in payload) {
    const msg = payload.message || "Backend request failed";
    const err = new Error(msg);
    (err as any).error_code = payload.error?.code;
    (err as any).details = payload.error?.details;
    (err as any).data = payload.error;
    (err as any).meta = payload.meta;
    throw err;
  }

  // Legacy StandardResponse / { success: true, message: "..." }
  if (typeof payload === "object" && "success" in payload && !("id" in payload && !("data" in payload))) {
    if (!("data" in payload)) {
      if (!payload.success) {
        const msg = payload.error || payload.message || "Backend request failed";
        const err = new Error(msg);
        if (payload.error_code) (err as any).error_code = payload.error_code;
        (err as any).meta = payload.meta;
        throw err;
      }
      return payload as T;
    }

    if (!payload.success) {
      const msg = payload.error || "Backend request failed";
      const err = new Error(msg);
      if (payload.error_code) (err as any).error_code = payload.error_code;
      (err as any).meta = payload.meta;
      throw err;
    }
    return payload.data as T;
  }

  return payload as T;
}

export function unwrapEnvelope<T>(payload: any): EnvelopeResult<T> {
  if (
    payload &&
    typeof payload === "object" &&
    payload.status === "success" &&
    "data" in payload
  ) {
    return {
      data: payload.data as T,
      message: typeof payload.message === "string" ? payload.message : "",
      meta: payload.meta && typeof payload.meta === "object" ? payload.meta : {},
    };
  }

  if (
    payload &&
    typeof payload === "object" &&
    "success" in payload &&
    "data" in payload &&
    !("id" in payload && !("data" in payload))
  ) {
    const data = unwrap<T>(payload);
    return {
      data,
      message: typeof payload.message === "string" ? payload.message : "",
      meta: payload.meta && typeof payload.meta === "object" ? payload.meta : {},
    };
  }

  const data = unwrap<T>(payload);
  return {
    data,
    message: payload && typeof payload === "object" && typeof payload.message === "string" ? payload.message : "",
    meta: {},
  };
}

/**
 * Construct the proxied URL for a backend endpoint.
 * Note: For authenticated JWT endpoints, backend derives tenant_id from the token;
 * query param tenant_id is attached only when explicitly provided or when no auth token is active.
 */
export function buildBackendUrl(
  endpoint: string,
  queryParams: Record<string, string | number | boolean | undefined | null> = {},
  base: string = typeof window !== "undefined" ? window.location.origin : "http://127.0.0.1:3000"
): string {
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

  const proxyPath = normalizedEndpoint.startsWith("/api/")
    ? `/api/backend${normalizedEndpoint.replace(/^\/api/, "")}`
    : `/api/backend${normalizedEndpoint}`;

  const url = new URL(proxyPath, base);

  const isHealth = normalizedEndpoint.includes("/health") || normalizedEndpoint.includes("/backend-health");
  const isAuth = normalizedEndpoint.startsWith("/api/v1/auth");
  const isCalendar = normalizedEndpoint.startsWith("/api/v1/calendar");
  const isMemoryEndpoint = normalizedEndpoint.startsWith("/api/v1/memory");
  const isAdmin = normalizedEndpoint.startsWith("/api/v1/admin");
  const isWorkspaceScoped =
    normalizedEndpoint === "/api/v1/domains" ||
    normalizedEndpoint.startsWith("/api/v1/workspaces") ||
    normalizedEndpoint.startsWith("/api/v1/workspace/") ||
    normalizedEndpoint.startsWith("/api/v1/approvals");
  const hasTenantInPath = /\/[0-9a-fA-F-]{36}(\/|$)/.test(normalizedEndpoint);

  if (!isHealth && !isAuth && !isCalendar && !isMemoryEndpoint && !isAdmin && !isWorkspaceScoped && !hasTenantInPath) {
    const explicitTenant = queryParams.tenant_id;
    const tenant = explicitTenant ?? getTenantId();
    if (tenant) {
      url.searchParams.set("tenant_id", String(tenant));
    }
  }

  for (const [key, value] of Object.entries(queryParams)) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

export interface BackendFetchOptions extends RequestInit {
  skipAuth?: boolean;
  skipAuthRefresh?: boolean;
}

let refreshInFlight: Promise<string | null> | null = null;

async function attemptTokenRefresh(): Promise<string | null> {
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) return null;

  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const refreshUrl = buildBackendUrl("/api/v1/auth/refresh");
      const res = await fetch(refreshUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!res.ok) {
        clearStoredAuthSession();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
        }
        return null;
      }

      const data = unwrap<any>(await res.json());
      if (data?.access_token) {
        setStoredAuthSession({
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          tenantId: data.tenant?.id,
        });
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent(AUTH_UPDATED_EVENT, { detail: data }));
        }
        return data.access_token as string;
      }
      return null;
    } catch {
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

function formatDetailList(details: any[]): string {
  return details
    .map((d) => {
      if (typeof d === "string") return d;
      if (d && typeof d === "object") {
        const msg = d.msg || d.message || "";
        if (d.field && msg) return `${d.field}: ${msg}`;
        if (msg) return msg;
      }
      return JSON.stringify(d);
    })
    .filter(Boolean)
    .join("; ");
}

function extractErrorMessage(errJson: any, fallback: string): string {
  if (!errJson || typeof errJson !== "object") return fallback;

  // Phase 2 ErrorEnvelope: { status: "error", message, error: { code, details } }
  if (errJson.status === "error" && typeof errJson.message === "string") {
    const details = errJson.error?.details;
    if (
      errJson.error?.code === "VALIDATION_ERROR" &&
      Array.isArray(details) &&
      details.length > 0
    ) {
      const joined = formatDetailList(details);
      return joined ? `${errJson.message} (${joined})` : errJson.message;
    }
    return errJson.message;
  }

  if (typeof errJson.error === "string") return errJson.error;
  if (typeof errJson.message === "string") return errJson.message;
  if (typeof errJson.detail === "string") return errJson.detail;
  if (errJson.detail && typeof errJson.detail === "object") {
    if (typeof errJson.detail.message === "string") {
      const nested = Array.isArray(errJson.detail.errors)
        ? errJson.detail.errors.map((e: any) => (typeof e === "string" ? e : JSON.stringify(e))).join("; ")
        : "";
      return nested ? `${errJson.detail.message}: ${nested}` : errJson.detail.message;
    }
    if (Array.isArray(errJson.detail)) {
      return errJson.detail
        .map((d: any) => d.msg || d.message || JSON.stringify(d))
        .join("; ");
    }
  }
  return fallback;
}

async function performBackendRequest(
  endpoint: string,
  options: BackendFetchOptions = {},
  queryParams: Record<string, string | number | boolean | undefined | null> = {}
): Promise<any> {
  const { skipAuth, skipAuthRefresh, headers: customHeaders, ...fetchOptions } = options;
  const urlString = buildBackendUrl(endpoint, queryParams);

  const isFormData = typeof FormData !== "undefined" && fetchOptions.body instanceof FormData;

  const buildHeaders = (tokenOverride?: string | null): Record<string, string> => {
    const hdrs: Record<string, string> = {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      Accept: "application/json, text/calendar, text/plain",
      ...(customHeaders as Record<string, string> | undefined),
    };
    if (isFormData) {
      delete hdrs["Content-Type"];
      delete hdrs["content-type"];
    }
    const token = tokenOverride !== undefined ? tokenOverride : getStoredAccessToken();
    if (!skipAuth && token && !hdrs.Authorization && !hdrs.authorization) {
      hdrs.Authorization = `Bearer ${token}`;
    }
    return hdrs;
  };

  let res = await fetch(urlString, {
    ...fetchOptions,
    headers: buildHeaders(),
  });

  const isAuthBypassPath =
    endpoint.includes("/auth/login") ||
    endpoint.includes("/auth/register") ||
    endpoint.includes("/auth/refresh");

  if (res.status === 401 && !skipAuth && !skipAuthRefresh && !isAuthBypassPath) {
    const newToken = await attemptTokenRefresh();
    if (newToken) {
      res = await fetch(urlString, {
        ...fetchOptions,
        headers: buildHeaders(newToken),
      });
    }
  }

  if (!res.ok) {
    let errorDetail = `Backend returned ${res.status}: ${res.statusText}`;
    let errorCode: string | undefined;
    let errorData: any;
    let errorDetails: any[] | undefined;
    let requestId: string | undefined = res.headers?.get("X-Request-ID") || undefined;
    try {
      const errJson = await res.json();
      errorDetail = extractErrorMessage(errJson, errorDetail);
      if (errJson && typeof errJson === "object") {
        if (typeof errJson.error_code === "string") {
          errorCode = errJson.error_code;
        } else if (errJson.error && typeof errJson.error === "object" && typeof errJson.error.code === "string") {
          errorCode = errJson.error.code;
        }

        if (Array.isArray(errJson.error?.details)) {
          errorDetails = errJson.error.details;
        }

        if (errJson.data !== undefined && errJson.data !== null) {
          errorData = errJson.data;
        } else if (errJson.error && typeof errJson.error === "object") {
          errorData = {
            ...errJson.error,
            missing: Array.isArray(errJson.error.details) ? errJson.error.details : [],
          };
        }

        if (!requestId && typeof errJson.meta?.request_id === "string") {
          requestId = errJson.meta.request_id;
        }
      }
    } catch {
      // not JSON
    }
    const err = new Error(errorDetail);
    (err as any).status = res.status;
    if (errorCode) (err as any).error_code = errorCode;
    if (errorData !== undefined) (err as any).data = errorData;
    if (errorDetails !== undefined) (err as any).details = errorDetails;
    if (requestId) (err as any).request_id = requestId;
    throw err;
  }

  if (res.status === 204 || res.headers?.get("content-length") === "0") {
    return undefined;
  }

  const contentType = res.headers?.get("content-type") || "";
  if (contentType.includes("text/calendar") || contentType.includes("text/plain")) {
    return await res.text();
  }

  if (typeof res.text === "function") {
    const text = await res.text();
    if (!text) {
      return undefined;
    }
    return JSON.parse(text);
  }

  return await res.json();
}

/**
 * Unified fetch helper sending requests through Next.js proxy rewrite.
 * Automatically attaches Bearer token when signed in and refreshes on 401.
 */
export async function backendFetch<T>(
  endpoint: string,
  options: BackendFetchOptions = {},
  queryParams: Record<string, string | number | boolean | undefined | null> = {}
): Promise<T> {
  const raw = await performBackendRequest(endpoint, options, queryParams);
  return unwrap<T>(raw);
}

/**
 * Envelope-preserving fetch helper returning { data, message, meta } across both
 * Phase 2 Envelope responses and legacy unwrapped / StandardResponse payloads.
 */
export async function backendFetchEnvelope<T>(
  endpoint: string,
  options: BackendFetchOptions = {},
  queryParams: Record<string, string | number | boolean | undefined | null> = {}
): Promise<EnvelopeResult<T>> {
  const raw = await performBackendRequest(endpoint, options, queryParams);
  return unwrapEnvelope<T>(raw);
}
