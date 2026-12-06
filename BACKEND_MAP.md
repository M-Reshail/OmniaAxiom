# OmniAxiom Frontend-to-Backend Route Map

**Updated:** 2026-12-06 (Synced to `origin/main@3f4a901` + Phase 2 `origin/feat/phase2-api-format@1f6cfde`)

This document defines the exact mapping between OmniAxiom frontend screens, resource hooks, and FastAPI backend endpoints (`backend/`). All `/api/v1/*` JSON clients support both legacy unwrapped/StandardResponse bodies (`main`) and Phase 2 `Envelope` / `ErrorEnvelope` contracts.

---

## 1. Resource & Endpoint Mapping Table

| UI Screen | Resource Hook / Action | Method | Backend Endpoint Path | Backend Status | Auth | Notes |
|---|---|---|---|---|---|---|
| **Header & Demo Banner** | `useHealth()` | `GET` | `/backend-health` $\rightarrow$ `/health` | **Mounted (Live)** | Public | Unwrapped health probe |
| **Login Page** | `useAuth().login()` / `startWhatsappSigninReal` / `pollWhatsappChallengeReal` | `POST` / `GET` | `/api/v1/auth/login`, `/api/v1/auth/start`, `/api/v1/auth/challenges/{id}` | **Mounted (Live)** | Public / `X-Challenge-Secret` | Handles Phase 2 S1 `409 ACCOUNT_PASSWORD_REQUIRED` (`X-Account-Password` or `?new_account=true`) |
| **Register Page** | `useAuth().register()`, `useDomains()` | `POST` / `GET` | `/api/v1/auth/register`, `/api/v1/domains` | **Mounted (Live)** | Public | Dynamic domain pack selection |
| **API Client (401 Retry & Logout)** | `attemptTokenRefresh()`, `logoutReal()` | `POST` | `/api/v1/auth/refresh`, `/api/v1/auth/logout` | **Mounted (Live)** | Refresh Token | Unwraps both bare & `Envelope` auth payloads |
| **Header & Tenants Switcher** | `useAuth().refreshProfile()`, `switchWorkspace()`, `useCreateWorkspace()` | `GET` / `POST` | `/api/v1/auth/me`, `/api/v1/workspaces`, `/api/v1/auth/refresh` | **Mounted (Live)** | Bearer | Supports account sessions with or without workspace |
| **Settings (Profile, Phone, Requirements)** | `useUpdateProfile()`, `useChangeOwnerPhone()`, `useRequirements()` | `PATCH` / `GET` | `/api/v1/auth/me/profile`, `/api/v1/auth/me/phone`, `/api/v1/auth/me/requirements` | **Mounted (Live)** | Bearer | Full readiness & quota checklist |
| **Onboarding & Channels** | `useSetBusinessWhatsappNumber()` | `PUT` | `/api/v1/auth/tenant/whatsapp-number` | **Mounted (Live)** | Bearer (`owner`) | Omits `whatsapp_phone_number_id` (Phase 2 S4 admin-bound) |
| **Settings#verification** | `useWorkspaceVerification()`, `useSubmitWorkspaceVerification()` | `GET` / `POST` | `/api/v1/workspace/verification` | **Mounted (Live)** | Bearer (`owner` / `primary`) | Multipart JPEG/PNG CNIC submission & cap lifting |
| **Team & Operator Numbers** | `useTeamMembers()`, `useInviteWorkspaceNumber()`, `useRevokeWorkspaceNumber()`, `useMakePrimaryWorkspaceNumber()` | `GET/POST/DELETE` | `/api/v1/workspace/numbers`, `/{id}`, `/{id}/make-primary` | **Mounted (Live)** | Bearer (`owner` / `primary`) | Generates WhatsApp `JOIN <code>` & `wa.me` links |
| **Platform Admin Console (`/admin`)** | `useAdminVerificationQueue()`, `useAdminVerificationDetail()`, `useApproveAdminVerification()`, `useRejectAdminVerification()`, `useBindWorkspaceWhatsappChannel()` | `GET/POST/PUT` | `/api/v1/admin/verifications/*`, `/api/v1/admin/workspaces/{id}/whatsapp-channel` | **Mounted (Live; S4 in Phase 2)** | Bearer (`platform_admin`) | CNIC review queue, JPEG blob viewer, & S4 Meta channel binding |
| **Approvals Queue (`/approvals`)** | `useApprovals()`, `useDecideApproval()` | `GET` / `POST` | `/api/v1/approvals`, `/{code}/approve`, `/{code}/reject` | **Mounted (Live)** | Bearer (`owner`/`admin`) | Supports both legacy `{status}` and Phase 2 `{code, decision}` |
| **Monitoring & Dashboard** | `useMemoryMetrics()` | `GET` | `/api/v1/memory/metrics` | **Mounted (Live)** | Bearer | Hybrid memory telemetry |
| **Diagnostics & Conversations** | `useUserPreference()`, `useDeleteUserPreference()`, `useConversationSummaries()` | `GET` / `DELETE` | `/api/v1/memory/preferences/{phone}`, `/api/v1/memory/conversations/{phone}` | **Mounted (Live)** | Bearer | Durable preferences & archived summaries |
| **Calendar Sync** | `useBookingIcs(token)` | `GET` | `/api/v1/calendar/bookings/{token}.ics` | **Mounted (Live)** | Signed HMAC Token | `text/calendar` RFC 5545 |
| **Domains & Schema** | `useFields()`, `useCreateField()`, `useUpdateField()`, `useDeleteField()` | `GET/POST/PATCH/DELETE` | `/api/v1/fields`, `/api/v1/fields/{field_id}` | **Mounted (Live)** | Bearer (`owner` writes in S16) | Supports `multi_select`, `reference`, & buyer visibility |
| **Inventory & Dashboard** | `useProperties()`, `usePropertiesPage()`, `useCreateProperty()`, `useUpdateProperty()`, `useDeleteProperty()` | `GET/POST/PATCH/DELETE` | `/api/v1/properties`, `/api/v1/properties/{id}` | **Mounted (Live)** | Bearer | Supports `meta.pagination`, `QUOTA_EXCEEDED`, & `202 pending_approval` (`status` / `state`) |
| **Diagnostics Playground** | `useExtractIntent()` | `POST` | `/api/v1/intent/extract` | **Removed (`A11`) / Demo** | — | Demo adapter only |
| **Overview Aggregates** | `useDashboard()` | `GET` | `/api/v1/dashboard/metrics` | **Missing in backend** | — | Demo adapter |
| **Tenants Catalog** | `useTenants()` | `GET` | `/api/v1/tenants` | **Missing in backend** | — | Demo catalog + live JWT workspaces |
| **AI Agents** | `useAgents()` | `GET` | `/api/v1/agents` | **Missing in backend** | — | Demo adapter |
| **Conversations Threads** | `useConversations()` | `GET` | `/api/v1/conversations` | **Missing in backend** | — | Demo adapter + live Memory Inspector |
| **Activity Stream** | `useActivity()` | `GET` | `/api/v1/activity` | **Missing in backend** | — | Demo adapter |
| **WABA Secret Rotation** | `useChannelConfig()` | `GET` / `POST` | `/api/v1/channels` | **Missing in backend** | — | Demo adapter + live WA binding + `/admin` S4 bind |
| **Site Visits** | `useVisits()` | `GET` / `PATCH` | `/api/v1/visits` | **Missing in backend** | — | Demo adapter (booking managed via WhatsApp + `.ics`) |
| **Knowledge Base** | `useDocuments()` | `GET` / `PATCH` | `/api/v1/documents` | **Missing in backend** | — | Demo adapter |

---

## 2. Next.js Proxy Rewrites (`next.config.mjs`)

To prevent CORS issues and Windows IPv6 `localhost` fallback latency:
- `/api/backend/:path*` $\rightarrow$ `${BACKEND_URL:-http://127.0.0.1:8000}/api/:path*`
- `/backend-health` $\rightarrow$ `${BACKEND_URL:-http://127.0.0.1:8000}/health`
