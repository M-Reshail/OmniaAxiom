# OmniAxiom Backend Architecture & API Audit

**Document Version:** 2.0.0  
**Updated:** 2026-11-28 (Synced to backend `main@e96f9b9`)  
**Workspace:** `d:\OmniAxiom\PropAgent-AI`  
**Target Backend:** FastAPI (`backend/`) — Strictly Read-Only from Frontend Scope

---

## 1. Executive Summary

Following backend updates (`feat/auth-onboarding`, `feat/booking-management`, `feat/agent-owner-approval`, `feat/guardrails`, `fix/whatsapp-ingress-reliability`), `backend/api/router/__init__.py` now mounts **7 routers**:
1. `whatsapp_router` (`/api/v1/webhooks`)
2. `auth_router` (`/api/v1/auth`)
3. `memory_router` (`/api/v1/memory`)
4. `calendar_router` (`/api/v1/calendar`)
5. `fields_router` (`/api/v1/fields`)
6. `properties_router` (`/api/v1/properties`)
7. `dashboard_router` (`/dashboard`)

Only `intent.py` (`POST /api/v1/intent/extract`) remains unmounted in `api_router`.

---

## 2. Mounted Endpoint Inventory

| HTTP Method | Full Mounted Path | Auth Required | Tenant Scoping | Request Params / Body | Response Shape | Source File |
|---|---|---|---|---|---|---|
| `GET` | `/health` | Public | None | None | `{"status": "ok", "service": "PropAgent AI Backend"}` | `backend/main.py` |
| `POST` | `/api/v1/auth/register` | Public | Creates `Tenant` + owner `User` | `RegisterRequest` | `AuthResponse` (`201`) | `backend/api/v1/endpoints/auth.py` |
| `POST` | `/api/v1/auth/login` | Public (5 fails/15m → `429`) | Resolves user + tenant | `LoginRequest` (`email` or `phone_number` + `password`) | `AuthResponse` | `backend/api/v1/endpoints/auth.py` |
| `POST` | `/api/v1/auth/refresh` | Refresh Token | Verified from refresh JWT | `RefreshRequest` | `AuthResponse` | `backend/api/v1/endpoints/auth.py` |
| `GET` | `/api/v1/auth/me` | Bearer JWT | JWT `tenant_id` | None | `MeResponse` | `backend/api/v1/endpoints/auth.py` |
| `PATCH` | `/api/v1/auth/me/phone` | Bearer JWT | JWT `tenant_id` | `ChangePhoneRequest` | `PhoneChangedResponse` | `backend/api/v1/endpoints/auth.py` |
| `PUT` | `/api/v1/auth/tenant/whatsapp-number` | Bearer JWT (`owner`) | JWT `tenant_id` | `BusinessNumberRequest` | `TenantOut` | `backend/api/v1/endpoints/auth.py` |
| `GET` | `/api/v1/fields` | Bearer JWT | JWT `tenant_id` + RLS | `domain`, `entity_type` | `FieldDefinitionResponse[]` | `backend/api/v1/endpoints/fields.py` |
| `POST` | `/api/v1/fields` | Bearer JWT | JWT `tenant_id` + RLS | `FieldDefinitionCreate` | `FieldDefinitionResponse` (`201`) | `backend/api/v1/endpoints/fields.py` |
| `PUT` / `PATCH` | `/api/v1/fields/{field_id}` | Bearer JWT | JWT `tenant_id` + RLS | `FieldDefinitionUpdate` | `FieldDefinitionResponse` | `backend/api/v1/endpoints/fields.py` |
| `DELETE` | `/api/v1/fields/{field_id}` | Bearer JWT | JWT `tenant_id` + RLS | Path: `field_id` | `{"success": true, "message": ...}` | `backend/api/v1/endpoints/fields.py` |
| `GET` | `/api/v1/properties` | Bearer JWT | JWT `tenant_id` + RLS | `status`, `area`, `min_price`, `max_price`, `limit`, `offset` | `PropertyResponse[]` | `backend/api/v1/endpoints/properties.py` |
| `GET` | `/api/v1/properties/{property_id}` | Bearer JWT | JWT `tenant_id` + RLS | Path: `property_id` | `PropertyResponse` | `backend/api/v1/endpoints/properties.py` |
| `POST` | `/api/v1/properties` | Bearer JWT | JWT `tenant_id` + RLS | `domain`, `PropertyCreateRequest` | `PropertyResponse` (`201`) | `backend/api/v1/endpoints/properties.py` |
| `PATCH` | `/api/v1/properties/{property_id}` | Bearer JWT | JWT `tenant_id` + RLS | `domain`, `PropertyUpdateRequest` | `PropertyResponse` | `backend/api/v1/endpoints/properties.py` |
| `DELETE` | `/api/v1/properties/{property_id}` | Bearer JWT | JWT `tenant_id` + RLS | Path: `property_id` | `{"success": true, "message": ...}` | `backend/api/v1/endpoints/properties.py` |
| `GET` | `/api/v1/memory/metrics` | Bearer JWT | JWT `tenant_id` | `recent_hours` (1–168) | `StandardResponse[dict]` | `backend/api/v1/endpoints/memory_metrics.py` |
| `GET` | `/api/v1/memory/preferences/{sender_phone}` | Bearer JWT | JWT `tenant_id` | Path: `sender_phone` | `StandardResponse[dict]` | `backend/api/v1/endpoints/memory_metrics.py` |
| `DELETE` | `/api/v1/memory/preferences/{sender_phone}` | Bearer JWT | JWT `tenant_id` | Path: `sender_phone` | `StandardResponse[dict]` | `backend/api/v1/endpoints/memory_metrics.py` |
| `GET` | `/api/v1/memory/conversations/{sender_phone}` | Bearer JWT | JWT `tenant_id` | Path: `sender_phone`, Query: `limit` | `StandardResponse[dict]` | `backend/api/v1/endpoints/memory_metrics.py` |
| `GET` | `/api/v1/calendar/bookings/{token}.ics` | Signed HMAC Token | Encoded in HMAC token | Path: `token` | `text/calendar` | `backend/api/v1/endpoints/calendar.py` |
| `GET` | `/api/v1/webhooks/whatsapp` | `hub.verify_token` | Global | `hub.mode`, `hub.challenge`, `hub.verify_token` | `text/plain` challenge | `backend/api/v1/endpoints/whatsapp.py` |
| `POST` | `/api/v1/webhooks/whatsapp` | `X-Hub-Signature-256` | Worker resolves `ChannelConnection` | `WhatsAppWebhookPayload` | `StandardResponse` | `backend/api/v1/endpoints/whatsapp.py` |

*(Unmounted: `POST /api/v1/intent/extract` in `backend/api/v1/endpoints/intent.py`.)*

---

## 3. Auth & Security Architecture (`backend/api/deps.py`)

- `get_current_tenant_context` requires `Authorization: Bearer <access_token>` (HS256 JWT), reloads `User` and `Tenant` from PostgreSQL, verifies `is_active` and `password_hash`, and binds `tenant_id` to the async DB session for RLS.
- Client-supplied `?tenant_id=` differing from the JWT claim returns `403 Forbidden`.
- `require_owner` restricts owner-only operations (such as `PUT /api/v1/auth/tenant/whatsapp-number`) to `role == "owner"`.

---

## 4. Database Models vs. REST Exposure

| Model | File | REST API Status |
|---|---|---|
| `Tenant` | `backend/db/models/tenant.py` | Created via `/auth/register`, viewed via `/auth/me`, WA number via `/auth/tenant/whatsapp-number`. No multi-tenant list endpoint. |
| `User` | `backend/db/models/user.py` | Owner phone via `/auth/me/phone`. No `/api/v1/team` CRUD endpoints yet. |
| `ChannelConnection` / `WebhookEvent` / `ConversationState` | `backend/db/models/channel.py` | Synced on `/auth/tenant/whatsapp-number` & webhooks. No `/api/v1/channels` or `/api/v1/conversations` REST routes yet. |
| `EntityFieldDefinition` | `backend/db/models/field_definition.py` | **Full REST CRUD** (`/api/v1/fields`). |
| `Property` | `backend/db/models/property.py` | **Full REST CRUD** (`/api/v1/properties`). Note: `GET /api/v1/properties` defaults to `status == "available"` when `status` is omitted. |
| `Visit` & `BookingEvent` | `backend/db/models/visit.py`, `booking_event.py` | Signed `.ics` export (`/api/v1/calendar/bookings/{token}.ics`). Full lifecycle exists in MCP/booking services, no `/api/v1/visits` REST routes yet. |
| `ApprovalRequest` | `backend/db/models/approval_request.py` | Implemented in `approval_service.py` (WhatsApp codes), no `/api/v1/approvals` REST routes yet. |
| `UserMemoryPreference` & `ConversationSummary` | `backend/db/models/user_memory.py` | **Live REST** (`/api/v1/memory/*`). |
