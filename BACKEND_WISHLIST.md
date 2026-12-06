# OmniAxiom Backend Wishlist & Engineering Specification

**Updated:** 2026-12-06 (Synced to `origin/main@3f4a901` + Phase 2 `origin/feat/phase2-api-format@1f6cfde`)

This document tracks backend REST endpoints that are now live versus those still missing for screens currently using Demo adapters.

---

## 1. Completed & Mounted in Backend (`api_router`)

- `/api/v1/auth/*` (`register`, `login`, `start`, `challenges/{id}`, `refresh`, `logout`, `me`, `me/requirements`, `me/profile`, `me/phone`, `tenant/whatsapp-number`)
- `/api/v1/domains`, `/api/v1/workspaces`
- `/api/v1/workspace/numbers` (`GET`, `POST`, `DELETE`, `make-primary`)
- `/api/v1/workspace/verification` (`GET`, `POST` multipart CNIC upload)
- `/api/v1/admin/*` (`verifications` queue/detail/photo/approve/reject, plus `workspaces/{id}/whatsapp-channel` in Phase 2 S4)
- `/api/v1/approvals/*` (`GET`, `/{code}/approve`, `/{code}/reject`)
- `/api/v1/fields/*` (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`)
- `/api/v1/properties/*` (`GET` list/single, `POST`, `PATCH`, `DELETE`, `202 pending_approval`, quota checks)
- `/api/v1/memory/*` (`metrics`, `preferences/{phone}` `GET`/`DELETE`, `conversations/{phone}`)
- `/api/v1/calendar/bookings/{token}.ics` (signed HMAC `.ics` download)

*(Note: `backend/api/v1/endpoints/intent.py` was never mounted in `main` and is removed as dead code in Phase 2 `A11`.)*

---

## 2. Still Missing in Backend for Full Live Dashboard Parity

1. **Bookings / Site Visits (`/visits`, `/calendar`):**
   - `GET /api/v1/visits` (list tenant visits by status/date with signed `.ics` token/URL)
   - `PATCH /api/v1/visits/{id}` (confirm, reject, reassign dealer, reschedule, cancel)
   - Google Calendar OAuth connect/disconnect endpoints & `PATCH /api/v1/tenants/me` (`timezone`)
2. **Conversations & Manual Outbound Reply (`/conversations`):**
   - `GET /api/v1/conversations` (derived from `ConversationState`, `Lead`, and message history)
   - `POST /api/v1/conversations/{id}/reply` (enqueue outbound WhatsApp reply)
3. **Channel Secret Rotation (`/channels`):**
   - `GET /api/v1/channels` & `POST /api/v1/channels` (read/rotate WABA secret tokens; Meta Phone Number ID binding is already solved for platform staff in Phase 2 via `PUT /api/v1/admin/workspaces/{tenant_id}/whatsapp-channel`)
4. **Dashboard Aggregates, Activity Audit & Agents (`/dashboard`, `/activity`, `/agents`):**
   - `GET /api/v1/dashboard/metrics` (turn volume, thread breakdown, latency)
   - `GET /api/v1/activity` (unified `AuditLog` + `BookingEvent` + `WebhookEvent` + `ApprovalRequest` stream)
   - `GET /api/v1/agents` (configured domain agents & live worker health)
5. **Knowledge Base & Property Media (`/documents`, `/inventory`):**
   - `GET/POST/PATCH /api/v1/documents` (Qdrant RAG document upload & retirement)
   - Property media upload & ingestion trigger endpoints
6. **Generic Custom Entity Store REST Endpoints (`/domains`):**
   - REST CRUD for custom `EntityType` / `EntityRecord` models so `reference` fields on custom entity types can be managed directly from the web UI
