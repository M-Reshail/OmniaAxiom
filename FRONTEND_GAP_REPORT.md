# OmniAxiom Frontend Gap & Status Report

**Document Version:** 2.0.0  
**Updated:** 2026-11-28  
**Workspace:** `d:\OmniAxiom\PropAgent-AI\frontend/` (compared against read-only `backend/`)

---

## 1. Screen-by-Screen Implementation & Backend Wiring Status

| Route | Screen | Built in Frontend? | Backend Endpoint(s) | Current Mode / Notes |
|---|---|---|---|---|
| `/` | Overview Mission Control | **Yes** | `/health`, `/api/v1/properties`, `/api/v1/fields`, `/api/v1/memory/metrics`, `useDashboard()` | **Hybrid (Live + Demo):** Property count, schema slot count, and memory latency run live when signed in; aggregate turn charts use `useDashboard()` Demo adapter (`Not exposed by backend`). |
| `/login` | Owner Sign In | **Yes** | `POST /api/v1/auth/login` | **Live:** Supports Email or Phone + Password, `429` rate-limit feedback, and Demo entry. |
| `/register` | Agency Onboarding | **Yes** | `POST /api/v1/auth/register` | **Live:** Creates `Tenant` + `owner` `User`, supports immediate or deferred WhatsApp Business number selection. |
| `/inventory` | Inventory & Properties | **Yes** | `/api/v1/properties` (`GET`, `POST`, `PATCH`, `DELETE`) + `/api/v1/fields` | **Live (when signed in) / Demo:** Full CRUD, status tabs (`all`, `draft`, `available`, `reserved`, `sold`), area/price filters, pagination, PKR Lac/Crore formatting, and dynamic JSONB form rendering. |
| `/domains` | Domains & Schema | **Yes** | `/api/v1/fields` (`GET`, `POST`, `PATCH`, `DELETE`) | **Live (when signed in) / Demo:** Full field definition CRUD with `is_system` delete lock and `select` options editor. |
| `/monitoring` | Monitoring & Memory | **Yes** | `/health`, `/api/v1/memory/metrics` | **Live:** Real health probe + token budget breakdown; unexposed infra cards (`Postgres`, `Redis`, `WhatsApp`, `Qdrant`) marked `Not exposed by backend`. |
| `/diagnostics` | Diagnostics & NLU | **Yes** | `/api/v1/memory/preferences/{phone}`, `/api/v1/memory/conversations/{phone}`, `/api/v1/intent/extract` | **Hybrid (Live + Demo):** Buyer memory preference lookup/soft-delete and archived summaries run live; Intent Extraction playground uses Demo adapter (`intent.py` unmounted in backend). |
| `/calendar` | Calendar Sync & `.ics` | **Yes** | `/api/v1/calendar/bookings/{token}.ics` | **Hybrid (Live + Demo):** Signed HMAC token `.ics` fetcher/downloader works live; Google OAuth status and agenda use Demo adapter. |
| `/channels` | WhatsApp Channels | **Yes** | `/api/v1/auth/me`, `/api/v1/auth/tenant/whatsapp-number`, `/api/v1/webhooks/whatsapp` | **Hybrid (Live + Demo):** Live tenant WhatsApp binding & onboarding modal + webhook URL copy; WABA secret rotation uses Demo adapter. |
| `/settings` | Settings & Security | **Yes** | `/health`, `/api/v1/auth/me/phone`, `/api/v1/auth/tenant/whatsapp-number` | **Live:** Theme switcher (Warm Beige / Dark Slate), Demo/Live runtime switch, owner dealer phone update, and WhatsApp Business number modal. |
| `/conversations` | Conversations & Inspector | **Yes** | `/api/v1/memory/preferences/{phone}`, `/api/v1/memory/conversations/{phone}` | **Hybrid (Live + Demo):** Context Inspector fetches live buyer memory & summaries when signed in; message threads & simulated reply use Demo adapter (`/api/v1/conversations` missing in backend). |
| `/visits` | Site Visits Manager | **Yes** | None (`/api/v1/visits` missing) | **Demo (`Not exposed by backend`):** Table/Agenda toggle, status tabs, Reassign Dealer, Reschedule, Cancel modals, `.ics` export. |
| `/approvals` | Approvals Queue | **Yes** | None (`/api/v1/approvals` missing) | **Demo (`Not exposed by backend`):** Side-by-side before/after diff viewer (`formatPKR`) with Approve/Reject decision modals. |
| `/documents` | Knowledge Base | **Yes** | None (`/api/v1/documents` missing) | **Demo (`Not exposed by backend`):** Category filters, vector chunk indicators, Active/Retired toggle, upload preview modal. |
| `/team` | Team & Roles | **Yes** | `/api/v1/auth/me` (owner) | **Hybrid (Live Owner + Demo Roster):** Shows live authenticated owner card; multi-member roster/role editor/invite modal use Demo adapter (`/api/v1/team` missing). |
| `/tenants` | Tenants Management | **Yes** | `/api/v1/auth/me`, `/api/v1/auth/register` | **Hybrid (Live Tenant + Demo Catalog):** Shows live JWT tenant card when signed in; multi-org catalog uses Demo adapter. |
| `/agents` | AI Agents | **Yes** | None (`/api/v1/agents` missing) | **Demo (`Not exposed by backend`):** Agent personas, model tier cards, and blueprint inspector modal. |
| `/activity` | Activity Logs | **Yes** | None (`/api/v1/activity` missing) | **Demo (`Not exposed by backend`):** Audit stream with event type filters and search. |

---

## 2. Resolved Gaps (Since v1.0.0)

- **Authentication & Onboarding:** Replaced hardcoded `DEMO_USER` stub with real JWT Bearer injection, 401 single-flight refresh, `/login`, `/register`, `/settings` phone change, and `WhatsAppOnboardingModal`/`Banner`.
- **Missing Sidebar Routes:** Built all 6 missing pages (`/visits`, `/calendar`, `/approvals`, `/documents`, `/channels`, `/team`) plus `/diagnostics`, `/login`, `/register`, and `loading.tsx`. Zero broken sidebar links remain.
- **Data Layer & Honesty Fixes:** Eliminated direct `mockData.ts` imports in pages, fixed hardcoded `"Blocked"` `SourceBadge` labels, connected runtime `isDemoMode` toggle to TanStack Query hooks, and fixed `memory/real.ts` + `calendar/real.ts` + `fields/real.ts` contracts to match `main@e96f9b9`.
- **Full CRUD & Utilities:** Added Edit/Delete flows on `/inventory` and `/domains`, dynamic schema-driven property forms, `formatPKR` Lac/Crore formatting, `ToastContext`, and navigation responsiveness optimizations (`optimizePackageImports`, optimistic `Sidebar` highlight, `loading.tsx`, `127.0.0.1` proxy).

---

## 3. Remaining External Dependencies (Backend Scope)

All remaining gaps require backend REST endpoints (see `BACKEND_WISHLIST.md`) and cannot be solved purely in the frontend:
- REST CRUD endpoints for `/api/v1/visits`, `/api/v1/approvals`, `/api/v1/conversations`, `/api/v1/team`, `/api/v1/channels`, `/api/v1/documents`, `/api/v1/dashboard/metrics`, `/api/v1/activity`, and `/api/v1/agents`.
- Mounting `backend/api/v1/endpoints/intent.py` in `backend/api/router/__init__.py`.
- Google Calendar OAuth flow & property photo upload / Qdrant ingestion trigger endpoints.
