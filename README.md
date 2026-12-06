# OmniAxiom Frontend Architecture

OmniAxiom is a domain-agnostic, multi-tenant conversational AI and business automation platform. This Next.js 14 (App Router) frontend provides the centralized control plane for managing agencies, multi-tenant WhatsApp AI agents, dynamic JSONB inventory schemas, buyer memory diagnostics, and operational workflows.

> [!WARNING]
> The mock backend server in `tools/mock_backend.mjs` is local test tooling used strictly for offline contract and UI verification, and must never be treated as the real backend.

---

## 1. Authentication, Tenant Scoping & Live/Demo Switching

- **JWT Bearer Authentication:** `/login` and `/register` integrate directly with `/api/v1/auth/login`, `/api/v1/auth/register`, `/api/v1/auth/refresh`, and `/api/v1/auth/me`.
- **Automatic 401 Refresh:** `src/lib/api/client.ts` injects `Authorization: Bearer <access_token>` on authenticated calls and performs single-flight token refresh via `POST /api/v1/auth/refresh` on `401`.
- **Strict Tenant Isolation:** On authenticated requests, the backend derives `tenant_id` from the verified JWT. The frontend synchronizes `omniaxiom_tenant_id` with `authTenant.id` and locks the header tenant switcher when signed in.
- **Runtime Demo vs. Live Toggle:** The `DemoBanner` and `/settings` toggle (`omniaxiom_demo_mode` in `localStorage`) switch all mounted auth-protected endpoints (`fields`, `properties`, `memory`) between Live FastAPI data and Demo adapters. When signed out, auth-protected mounted endpoints default to Demo so the UI remains explorable without 401 crashes.

---

## 2. Environment Variables & Per-Resource Mock Flags

Each resource in `src/lib/api/<resource>/` can be overridden with `NEXT_PUBLIC_USE_MOCK_<RESOURCE>` (`"true"` or `"false"`).

| Environment Variable | Default Behavior | Target Backend Endpoint | Backend Status |
|---|---|---|---|
| `NEXT_PUBLIC_TENANT_ID` | `11111111-1111-1111-1111-111111111111` | N/A | Demo tenant fallback when unauthenticated |
| `NEXT_PUBLIC_USE_MOCK_HEALTH` | `false` | `GET /health` (`/backend-health`) | **Mounted & Live (Public)** |
| `NEXT_PUBLIC_USE_MOCK_AUTH` | `false` | `/api/v1/auth/*` (incl. `/start`, `/challenges/{id}`, `/me/requirements`) | **Mounted & Live** |
| `NEXT_PUBLIC_USE_MOCK_DOMAINS` | `false` | `GET /api/v1/domains` | **Mounted & Live (Public)** |
| `NEXT_PUBLIC_USE_MOCK_WORKSPACES` | Live when signed in, else Demo | `POST /api/v1/workspaces` | **Mounted & Live (Bearer)** |
| `NEXT_PUBLIC_USE_MOCK_NUMBERS` | Live when signed in, else Demo | `GET/POST /api/v1/workspace/numbers`, `/{id}`, `/{id}/make-primary` | **Mounted & Live (Bearer Owner)** |
| `NEXT_PUBLIC_USE_MOCK_VERIFICATION` | Live when signed in, else Demo | `GET/POST /api/v1/workspace/verification` | **Mounted & Live (Bearer Owner)** |
| `NEXT_PUBLIC_USE_MOCK_ADMIN` | `false` | `/api/v1/admin/verifications/*`, `/api/v1/admin/workspaces/{id}/whatsapp-channel` | **Mounted & Live (`platform_admin`)** |
| `NEXT_PUBLIC_USE_MOCK_APPROVALS` | Live when signed in, else Demo | `GET /api/v1/approvals`, `POST /api/v1/approvals/{code}/approve\|reject` | **Mounted & Live (Bearer Owner/Admin)** |
| `NEXT_PUBLIC_USE_MOCK_CALENDAR` | `false` | `GET /api/v1/calendar/bookings/{token}.ics` | **Mounted & Live (Signed Token)** |
| `NEXT_PUBLIC_USE_MOCK_MEMORY` | Live when signed in, else Demo | `GET /api/v1/memory/metrics`<br>`GET/DELETE /api/v1/memory/preferences/{phone}`<br>`GET /api/v1/memory/conversations/{phone}` | **Mounted & Live (Bearer)** |
| `NEXT_PUBLIC_USE_MOCK_FIELDS` | Live when signed in, else Demo | `GET/POST /api/v1/fields`<br>`PATCH/PUT/DELETE /api/v1/fields/{id}` | **Mounted & Live (Bearer; owner writes in S16)** |
| `NEXT_PUBLIC_USE_MOCK_PROPERTIES` | Live when signed in, else Demo | `GET/POST /api/v1/properties`<br>`GET/PATCH/DELETE /api/v1/properties/{id}` | **Mounted & Live (Bearer)** |
| `NEXT_PUBLIC_USE_MOCK_INTENT` | `true` | `POST /api/v1/intent/extract` | Unmounted in `main` / removed in Phase 2 (`A11`) |
| `NEXT_PUBLIC_USE_MOCK_DASHBOARD` | `true` | `GET /api/v1/dashboard/metrics` | Not exposed in REST API |
| `NEXT_PUBLIC_USE_MOCK_TENANTS` | `true` | `GET /api/v1/tenants` | Not exposed in REST API (use `/auth/me` & `/workspaces`) |
| `NEXT_PUBLIC_USE_MOCK_AGENTS` | `true` | `GET /api/v1/agents` | Not exposed in REST API |
| `NEXT_PUBLIC_USE_MOCK_CONVERSATIONS` | `true` | `GET /api/v1/conversations` | Not exposed in REST API |
| `NEXT_PUBLIC_USE_MOCK_ACTIVITY` | `true` | `GET /api/v1/activity` | Not exposed in REST API |
| `NEXT_PUBLIC_USE_MOCK_CHANNELS` | `true` | `GET/POST /api/v1/channels` | Not exposed (owner WA number via `/auth/tenant/whatsapp-number`; staff bind via `/admin`) |
| `NEXT_PUBLIC_USE_MOCK_VISITS` | `true` | `GET/PATCH /api/v1/visits` | Not exposed in REST API (MCP / WhatsApp pipeline only) |
| `NEXT_PUBLIC_USE_MOCK_DOCUMENTS` | `true` | `GET/PATCH /api/v1/documents` | Not exposed in REST API |
| `NEXT_PUBLIC_USE_MOCK_TEAM` | Live via `/workspace/numbers` when signed in | `GET/POST/DELETE /api/v1/workspace/numbers` | **Mounted & Live (Bearer Owner)** |

---

## 3. Data Layer Structure

Each domain resource lives in `src/lib/api/<resource>/`:

```text
src/lib/api/<resource>/
├── schema.ts   # Zod validation schema & TypeScript types aligned with backend Pydantic models
├── real.ts     # Real backend fetch client (proxied via /api/backend/*, validated with Zod)
├── mock.ts     # Typed mock client mirroring real response shapes
├── adapter.ts  # UI data transformer attaching SourceStatus ("Live" | "Demo" | "Blocked" | "Not exposed by backend")
└── hooks.ts    # TanStack Query hooks switching cleanly between real and mock
```

---

## 4. Running & Testing the Application

```powershell
# Install dependencies
npm install

# TypeScript check
npx tsc --noEmit

# Run unit & contract tests (vitest: 4 test files, 33 tests)
npm test

# Run Next.js development server (http://localhost:3000)
npm run dev

# Run production build & server (22 App Router page routes / 25 static pages)
npm run build
npm run start
```
