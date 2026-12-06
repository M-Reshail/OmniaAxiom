# OmniAxiom Frontend Gap & Status Report

**Document Version:** 3.0.0  
**Updated:** 2026-12-06  
**Workspace:** `d:\OmniAxiom\frontend/` (compared against read-only `backend/` `main@3f4a901` + GitHub `feat/phase2-api-format@1f6cfde`)

---

## 1. Screen-by-Screen Implementation & Backend Wiring Status

| Route | Screen | Built in Frontend? | Backend Endpoint(s) | Current Mode / Notes |
|---|---|---|---|---|
| `/dashboard` | Overview Mission Control | **Yes** | `/health`, `/api/v1/properties`, `/api/v1/fields`, `/api/v1/memory/metrics`, `useDashboard()` | **Hybrid (Live + Demo):** Property count, schema slot count, and memory latency run live when signed in; aggregate turn charts use `useDashboard()` Demo adapter (`Not exposed by backend`). |
| `/login` | Owner & Passwordless Sign In | **Yes** | `POST /api/v1/auth/login`, `POST /api/v1/auth/start`, `GET /api/v1/auth/challenges/{id}` | **Live:** Supports WhatsApp passwordless sign-in, Email/Phone + Password, `429` throttling feedback, and Phase 2 S1 `409 ACCOUNT_PASSWORD_REQUIRED` confirmation/new-account flow. |
| `/register` | Agency Onboarding | **Yes** | `POST /api/v1/auth/register`, `GET /api/v1/domains` | **Live:** Fetches domain options dynamically, creates account + tenant + owner, and supports immediate/deferred WhatsApp number selection. |
| `/tenants` | Workspaces & Switching | **Yes** | `/api/v1/auth/me`, `POST /api/v1/workspaces`, `POST /api/v1/auth/refresh`, `/api/v1/auth/me/profile` | **Hybrid (Live + Demo):** Full workspace creation & JWT workspace switching when signed in; multi-org catalog stays Demo (`GET /api/v1/tenants` missing). |
| `/inventory` | Inventory & Properties | **Yes** | `/api/v1/properties/*`, `/api/v1/fields` | **Live (when signed in) / Demo:** Full CRUD, pagination (`meta.pagination` in Phase 2), status/area/price filters, `QUOTA_EXCEEDED` guidance, `202 pending_approval` (`status` / `state`), and `multi_select` custom field inputs. |
| `/domains` | Domains & Dynamic Schema | **Yes** | `/api/v1/fields/*` | **Live (when signed in) / Demo:** Supports `text`, `number`, `boolean`, `select`, `multi_select`, `reference`, `date`, buyer privacy rules (`validation_rules.internal`), and owner-only guard (`S16`). |
| `/approvals` | Approvals Queue | **Yes** | `GET /api/v1/approvals`, `POST /api/v1/approvals/{code}/approve\|reject` | **Live (when signed in) / Demo:** Lists agent maker-checker requests and submits owner/admin approve/reject decisions across legacy & Phase 2 (`decision: approved \| rejected \| failed`) envelopes. |
| `/team` | Team & Operator Numbers | **Yes** | `/api/v1/workspace/numbers/*` | **Live (when signed in as owner) / Demo:** Invites extra co-owners/agents with `JOIN <code>` & `wa.me` links, transfers primary owner, revokes access, and surfaces `NUMBER_LIMIT_REACHED` / `OWNER_REQUIRED`. |
| `/channels` | WhatsApp Channels | **Yes** | `/api/v1/auth/me`, `/api/v1/auth/tenant/whatsapp-number`, `/api/v1/webhooks/whatsapp` | **Hybrid (Live + Demo):** Live tenant WA business number binding (`S4` compliant, omitting `whatsapp_phone_number_id`) + webhook callback URL; WABA secret rotation uses Demo adapter. |
| `/settings` | Settings & Verification | **Yes** | `/health`, `/api/v1/auth/me/*`, `/api/v1/auth/tenant/whatsapp-number`, `/api/v1/workspace/verification` | **Live:** Profile update, owner dealer phone change, readiness checklist, CNIC identity verification upload/status card, theme switcher, and Demo/Live switch. |
| `/admin` | Platform Staff Console | **Yes** | `/api/v1/admin/verifications/*`, `/api/v1/admin/workspaces/{id}/whatsapp-channel` | **Live (Platform Admin only):** CNIC queue inspection, authenticated JPEG blob photo viewer, approve/reject modals, and Phase 2 S4 Meta Phone Number ID channel binding. |
| `/monitoring` | Monitoring & Memory | **Yes** | `/health`, `/api/v1/memory/metrics` | **Live:** Real health probe + token budget breakdown; unexposed infra cards marked `Not exposed by backend`. |
| `/diagnostics` | Diagnostics & NLU | **Yes** | `/api/v1/memory/preferences/{phone}`, `/api/v1/memory/conversations/{phone}` | **Hybrid (Live + Demo):** Buyer memory lookup/deactivation and conversation summaries run live; Intent Extraction sandbox uses Demo simulation (`intent.py` unmounted / removed in Phase 2 `A11`). |
| `/calendar` | Calendar Sync & `.ics` | **Yes** | `/api/v1/calendar/bookings/{token}.ics` | **Hybrid (Live + Demo):** Signed HMAC token `.ics` fetcher/downloader works live; agenda/OAuth cards use Demo adapter. |
| `/conversations` | Conversations & Inspector | **Yes** | `/api/v1/memory/preferences/{phone}`, `/api/v1/memory/conversations/{phone}` | **Hybrid (Live + Demo):** Context Inspector runs live when signed in; chat threads use Demo adapter. |
| `/visits` | Site Visits Manager | **Yes** | None (`/api/v1/visits` missing) | **Demo (`Not exposed by backend`)** |
| `/documents` | Knowledge Base | **Yes** | None (`/api/v1/documents` missing) | **Demo (`Not exposed by backend`)** |
| `/agents` | AI Agents | **Yes** | None (`/api/v1/agents` missing) | **Demo (`Not exposed by backend`)** |
| `/activity` | Activity Logs | **Yes** | None (`/api/v1/activity` missing) | **Demo (`Not exposed by backend`)** |

---

## 2. Phase 2 Compatibility & Security Alignment (2026-12-06)

- **Universal Envelope + ErrorEnvelope Support:** `src/lib/api/client.ts` unwraps both legacy unwrapped/`StandardResponse` (`main@3f4a901`) and Phase 2 `{ status: "success" | "error", message, data, error: { code, details }, meta }` (`origin/feat/phase2-api-format@1f6cfde`) responses, including `401` token refresh envelopes and `request_id` capture.
- **S1 WhatsApp Challenge Password Guard:** `/login` detects `409 ACCOUNT_PASSWORD_REQUIRED` without losing the active challenge and prompts the user to verify with `X-Account-Password` or claim a fresh account with `?new_account=true`.
- **S4 Platform-Admin Channel Binding:** Owner onboarding modal no longer submits `whatsapp_phone_number_id` (preventing `403 PLATFORM_ADMIN_ONLY_FIELD`), and `/admin` supports staff CNIC review + `PUT /api/v1/admin/workspaces/{id}/whatsapp-channel`.
- **S16 & Dynamic Field Parity:** Schema mutations on `/domains` enforce owner-only controls and add `multi_select`, `reference`, and buyer visibility (`validation_rules.internal`) support alongside `/inventory` multi-select inputs and `meta.pagination`.

---

## 3. Remaining External Dependencies (Backend Scope)

All remaining Demo-only modules await backend REST endpoints (`BACKEND_WISHLIST.md`):
- `/api/v1/visits`, `/api/v1/conversations`, `/api/v1/channels`, `/api/v1/documents`, `/api/v1/dashboard/metrics`, `/api/v1/activity`, `/api/v1/agents`, and generic custom-entity CRUD for `reference` targets.
