# OmniAxiom Backend Wishlist & Engineering Specification

**Updated:** 2026-11-28 (Synced to backend `main@e96f9b9`)

This document tracks backend REST endpoints still missing for full live dashboard coverage on screens that currently operate with Demo adapters (or WhatsApp/MCP-only flows).

---

## 1. Completed / Already Mounted in Backend (`api_router`)

The following capabilities from earlier wishlist revisions are **now implemented and mounted** in `backend/api/router/__init__.py`:
- `/api/v1/auth/*` (`register`, `login`, `refresh`, `me`, `me/phone`, `tenant/whatsapp-number`) + JWT Bearer `get_current_tenant_context`
- `/api/v1/fields/*` (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`)
- `/api/v1/properties/*` (`GET` list/single, `POST`, `PATCH`, `DELETE`)
- `/api/v1/memory/*` (`metrics`, `preferences/{phone}` `GET`/`DELETE`, `conversations/{phone}`)
- `/api/v1/calendar/bookings/{token}.ics` (signed HMAC `.ics` download)

### Still Unmounted in `backend/api/router/__init__.py`:
```python
from backend.api.v1.endpoints.intent import router as intent_router
api_router.include_router(intent_router)  # Mounts POST /api/v1/intent/extract
```

---

## 2. Missing REST Endpoints Needed for Full Live Dashboard

1. **Bookings / Site Visits (`/visits`, `/calendar`):**
   - `GET /api/v1/visits` (list tenant visits by status/date, including signed `.ics` token/URL)
   - `PATCH /api/v1/visits/{id}` (confirm, reject, reassign dealer, reschedule, cancel — delegating to `backend/mcp/booking/service.py`)
   - Google Calendar OAuth connect/disconnect endpoints (`Tenant.google_calendar_refresh_token`) & `PATCH /api/v1/tenants/me` (`timezone`)
2. **Maker-Checker Approvals (`/approvals`):**
   - `GET /api/v1/approvals` (list `ApprovalRequest` items for tenant)
   - `POST /api/v1/approvals/{id}/decision` (approve/reject delegating to `backend/services/approval_service.py`)
3. **Conversations & Manual Outbound Reply (`/conversations`):**
   - `GET /api/v1/conversations` (derived from `ConversationState`, `Lead`, and message history)
   - `POST /api/v1/conversations/{id}/reply` (enqueue outbound WhatsApp message via `outbound_tasks.py`)
4. **Team & Role Management (`/team`):**
   - `GET /api/v1/team`, `POST /api/v1/team/invite`, `PATCH /api/v1/team/{id}/role` (CRUD on `User` records with normalized dealer phones)
5. **Channels & Webhook Health (`/channels`):**
   - `GET /api/v1/channels` & `POST /api/v1/channels` (read/update `ChannelConnection` and recent `WebhookEvent` / DLQ health)
6. **Dashboard Aggregates, Activity Audit & Agents (`/`, `/activity`, `/agents`):**
   - `GET /api/v1/dashboard/metrics` (turn volume, active thread breakdown, avg latency)
   - `GET /api/v1/activity` (unified `BookingEvent` + `WebhookEvent` + `ApprovalRequest` audit stream)
   - `GET /api/v1/agents` (configured domain agents & status)
7. **Knowledge Base & Property Media (`/documents`, `/inventory`):**
   - `GET/POST/PATCH /api/v1/documents` (Qdrant RAG document upload & retirement)
   - Property media upload & automatic `ingestion_worker` trigger on `POST`/`PATCH /api/v1/properties`
