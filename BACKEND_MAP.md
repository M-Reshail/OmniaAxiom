# OmniAxiom Frontend-to-Backend Route Map

This document defines the exact mapping between OmniAxiom frontend screens, resource hooks, and FastAPI backend endpoints (`PropAgent-AI/backend`).

---

## 1. Resource & Endpoint Mapping Table

| UI Screen | Resource Hook / Action | Method | Backend Endpoint Path | Backend Status | Auth | Response Envelope / Shape | Env Flag Override |
|---|---|---|---|---|---|---|---|
| **Header & Demo Banner** | `useHealth()` | `GET` | `/backend-health` $\rightarrow$ `/health` | **Mounted (Live)** | Public | `{"status": "ok", "service": "PropAgent AI Backend"}` | `NEXT_PUBLIC_USE_MOCK_HEALTH` |
| **Register Page** | `useAuth().register()` | `POST` | `/api/v1/auth/register` | **Mounted (Live)** | Public | `AuthResponse` (`access_token`, `refresh_token`, `user`, `tenant`, `onboarding_prompt`) | `NEXT_PUBLIC_USE_MOCK_AUTH` |
| **Login Page** | `useAuth().login()` | `POST` | `/api/v1/auth/login` | **Mounted (Live)** | Public | `AuthResponse` | `NEXT_PUBLIC_USE_MOCK_AUTH` |
| **API Client (401 Retry)** | `attemptTokenRefresh()` | `POST` | `/api/v1/auth/refresh` | **Mounted (Live)** | Refresh Token | `AuthResponse` | `NEXT_PUBLIC_USE_MOCK_AUTH` |
| **Auth Hydration / Profile** | `useAuth().refreshProfile()` | `GET` | `/api/v1/auth/me` | **Mounted (Live)** | Bearer | `MeResponse` | `NEXT_PUBLIC_USE_MOCK_AUTH` |
| **Settings (Owner Phone)** | `useChangeOwnerPhone()` | `PATCH` | `/api/v1/auth/me/phone` | **Mounted (Live)** | Bearer | `PhoneChangedResponse` | `NEXT_PUBLIC_USE_MOCK_AUTH` |
| **Onboarding / Channels** | `useSetBusinessWhatsappNumber()` | `PUT` | `/api/v1/auth/tenant/whatsapp-number` | **Mounted (Live)** | Bearer (Owner) | `TenantOut` | `NEXT_PUBLIC_USE_MOCK_AUTH` |
| **Monitoring & Dashboard** | `useMemoryMetrics()` | `GET` | `/api/v1/memory/metrics` | **Mounted (Live)** | Bearer | `{ success, data: { service, current_metrics, timestamp } }` | `NEXT_PUBLIC_USE_MOCK_MEMORY` |
| **Diagnostics & Conversations** | `useUserPreference()` | `GET` | `/api/v1/memory/preferences/{phone}` | **Mounted (Live)** | Bearer | `{ success, data: { tenant_id, sender_phone, preference, ... } }` | `NEXT_PUBLIC_USE_MOCK_MEMORY` |
| **Diagnostics** | `useDeleteUserPreference()` | `DELETE` | `/api/v1/memory/preferences/{phone}` | **Mounted (Live)** | Bearer | `{ success, data: { status: "deactivated" \| "not_found" } }` | `NEXT_PUBLIC_USE_MOCK_MEMORY` |
| **Diagnostics & Conversations** | `useConversationSummaries()` | `GET` | `/api/v1/memory/conversations/{phone}` | **Mounted (Live)** | Bearer | `{ success, data: { tenant_id, sender_phone, summaries } }` | `NEXT_PUBLIC_USE_MOCK_MEMORY` |
| **Calendar Sync** | `useBookingIcs(token)` | `GET` | `/api/v1/calendar/bookings/{token}.ics` | **Mounted (Live)** | Signed HMAC Token | `text/calendar` (RFC 5545) | `NEXT_PUBLIC_USE_MOCK_CALENDAR` |
| **Domains & Inventory** | `useFields()` | `GET` | `/api/v1/fields` | **Mounted (Live)** | Bearer | `FieldDefinitionResponse[]` | `NEXT_PUBLIC_USE_MOCK_FIELDS` |
| **Domains & Schema** | `useCreateField()` | `POST` | `/api/v1/fields` | **Mounted (Live)** | Bearer | `FieldDefinitionResponse` (`201`) | `NEXT_PUBLIC_USE_MOCK_FIELDS` |
| **Domains & Schema** | `useUpdateField()` | `PATCH` | `/api/v1/fields/{field_id}` | **Mounted (Live)** | Bearer | `FieldDefinitionResponse` | `NEXT_PUBLIC_USE_MOCK_FIELDS` |
| **Domains & Schema** | `useDeleteField()` | `DELETE` | `/api/v1/fields/{field_id}` | **Mounted (Live)** | Bearer | `{ success, message }` | `NEXT_PUBLIC_USE_MOCK_FIELDS` |
| **Inventory & Dashboard** | `useProperties()` | `GET` | `/api/v1/properties` | **Mounted (Live)** | Bearer | `PropertyResponse[]` | `NEXT_PUBLIC_USE_MOCK_PROPERTIES` |
| **Inventory** | `useProperty()` | `GET` | `/api/v1/properties/{property_id}` | **Mounted (Live)** | Bearer | `PropertyResponse` | `NEXT_PUBLIC_USE_MOCK_PROPERTIES` |
| **Inventory** | `useCreateProperty()` | `POST` | `/api/v1/properties` | **Mounted (Live)** | Bearer | `PropertyResponse` (`201`) | `NEXT_PUBLIC_USE_MOCK_PROPERTIES` |
| **Inventory** | `useUpdateProperty()` | `PATCH` | `/api/v1/properties/{property_id}` | **Mounted (Live)** | Bearer | `PropertyResponse` | `NEXT_PUBLIC_USE_MOCK_PROPERTIES` |
| **Inventory** | `useDeleteProperty()` | `DELETE` | `/api/v1/properties/{property_id}` | **Mounted (Live)** | Bearer | `{ success, message }` | `NEXT_PUBLIC_USE_MOCK_PROPERTIES` |
| **Diagnostics Playground** | `useExtractIntent()` | `POST` | `/api/v1/intent/extract` | **Unmounted in `api_router`** | None | `{ success, data: ExtractionData }` | `NEXT_PUBLIC_USE_MOCK_INTENT` |
| **Overview Dashboard** | `useDashboard()` | `GET` | `/api/v1/dashboard/metrics` | **Missing in backend** | — | Demo adapter | `NEXT_PUBLIC_USE_MOCK_DASHBOARD` |
| **Tenants Catalog** | `useTenants()` | `GET` | `/api/v1/tenants` | **Missing in backend** | — | Demo adapter | `NEXT_PUBLIC_USE_MOCK_TENANTS` |
| **AI Agents** | `useAgents()` | `GET` | `/api/v1/agents` | **Missing in backend** | — | Demo adapter | `NEXT_PUBLIC_USE_MOCK_AGENTS` |
| **Conversations** | `useConversations()` | `GET` | `/api/v1/conversations` | **Missing in backend** | — | Demo adapter | `NEXT_PUBLIC_USE_MOCK_CONVERSATIONS` |
| **Activity Stream** | `useActivity()` | `GET` | `/api/v1/activity` | **Missing in backend** | — | Demo adapter | `NEXT_PUBLIC_USE_MOCK_ACTIVITY` |
| **Channels (WABA Secrets)** | `useChannelConfig()` | `GET/POST` | `/api/v1/channels` | **Missing in backend** | — | Demo adapter | `NEXT_PUBLIC_USE_MOCK_CHANNELS` |
| **Site Visits** | `useVisits()` | `GET/PATCH` | `/api/v1/visits` | **Missing in backend** | — | Demo adapter | `NEXT_PUBLIC_USE_MOCK_VISITS` |
| **Approvals Queue** | `useApprovals()` | `GET/POST` | `/api/v1/approvals` | **Missing in backend** | — | Demo adapter | `NEXT_PUBLIC_USE_MOCK_APPROVALS` |
| **Knowledge Base** | `useDocuments()` | `GET/PATCH` | `/api/v1/documents` | **Missing in backend** | — | Demo adapter | `NEXT_PUBLIC_USE_MOCK_DOCUMENTS` |
| **Team Roster** | `useTeamMembers()` | `GET/PATCH/POST` | `/api/v1/team` | **Missing in backend** | — | Demo adapter | `NEXT_PUBLIC_USE_MOCK_TEAM` |

---

## 2. Next.js Proxy Rewrites (`next.config.mjs`)

To prevent CORS issues and Windows IPv6 `localhost` fallback latency:
- `/api/backend/:path*` $\rightarrow$ `http://127.0.0.1:8000/api/:path*`
- `/backend-health` $\rightarrow$ `http://127.0.0.1:8000/health`
