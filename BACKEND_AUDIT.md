# OmniAxiom Backend Architecture & API Audit

**Document Version:** 3.0.0  
**Updated:** 2026-12-06 (Synced to `origin/main@3f4a901` + Phase 2 `origin/feat/phase2-api-format@1f6cfde`)  
**Workspace:** `d:\OmniAxiom`  
**Target Backend:** FastAPI (`backend/`) — Strictly Read-Only from Frontend Scope

---

## 1. Executive Summary

`backend/api/router/__init__.py` now mounts **10 routers**:
1. `whatsapp_router` (`/api/v1/webhooks`)
2. `auth_router` (`/api/v1/auth`)
3. `memory_router` (`/api/v1/memory`)
4. `calendar_router` (`/api/v1/calendar`)
5. `fields_router` (`/api/v1/fields`)
6. `properties_router` (`/api/v1/properties`)
7. `dashboard_router` (`/dashboard` HTML control page)
8. `approvals_router` (`/api/v1/approvals`)
9. `workspaces_router` (`/api/v1` — domains, workspaces, operator numbers, CNIC verification)
10. `admin_router` (`/api/v1/admin` — platform staff CNIC review + Phase 2 channel binding)

`intent.py` (`POST /api/v1/intent/extract`) is unmounted in `main` and removed in Phase 2 (`A11` dead code cleanup).

---

## 2. Mounted Endpoint Inventory

| HTTP Method | Full Mounted Path | Auth Required | Notes / Phase 2 Updates | Source File |
|---|---|---|---|---|
| `GET` | `/health` | Public | `{"status": "ok", "service": "PropAgent AI Backend"}` (unwrapped infra probe) | `backend/main.py` |
| `POST` | `/api/v1/auth/register` | Public (IP throttled in Phase 2 S10) | Creates `Account` + `Tenant` + owner `User` | `backend/api/v1/endpoints/auth.py` |
| `POST` | `/api/v1/auth/login` | Public (rate limited) | Email OR Phone + password $\rightarrow$ `AuthResponse` | `backend/api/v1/endpoints/auth.py` |
| `POST` | `/api/v1/auth/start` | Public (rate limited) | Starts passwordless WhatsApp sign-in challenge (`202`) | `backend/api/v1/endpoints/auth.py` |
| `GET` | `/api/v1/auth/challenges/{id}` | `X-Challenge-Secret` (+ `X-Account-Password` / `?new_account=true` in Phase 2 S1) | Polls WhatsApp sign-in; Phase 2 returns `409 ACCOUNT_PASSWORD_REQUIRED` for unverified phones on password accounts | `backend/api/v1/endpoints/auth.py` |
| `POST` | `/api/v1/auth/refresh` | Refresh Token | Rotating token refresh; optional `tenant_id` switches active workspace | `backend/api/v1/endpoints/auth.py` |
| `POST` | `/api/v1/auth/logout` | Refresh Token body | Revokes refresh family (`204 No Content`); Phase 2 S2 immediately invalidates access tokens (`SESSION_REVOKED`) | `backend/api/v1/endpoints/auth.py` |
| `GET` | `/api/v1/auth/me` | Bearer JWT (Account or Tenant) | Returns `AccountOut`, `workspaces[]`, nullable `user` / `tenant` | `backend/api/v1/endpoints/auth.py` |
| `GET` | `/api/v1/auth/me/requirements` | Bearer JWT | Returns readiness & missing onboarding steps (`action?`) | `backend/api/v1/endpoints/auth.py` |
| `PATCH` | `/api/v1/auth/me/profile` | Bearer JWT | Sets `account.full_name` before creating workspace | `backend/api/v1/endpoints/auth.py` |
| `PATCH` | `/api/v1/auth/me/phone` | Bearer JWT (Tenant) | Changes dealer/owner phone (re-auth + throttled in Phase 2 S10) | `backend/api/v1/endpoints/auth.py` |
| `PUT` | `/api/v1/auth/tenant/whatsapp-number` | Bearer JWT (`owner`) | Sets workspace `business_whatsapp_number`; Phase 2 S4 forbids `whatsapp_phone_number_id` (`403 PLATFORM_ADMIN_ONLY_FIELD`) | `backend/api/v1/endpoints/auth.py` |
| `GET` | `/api/v1/domains` | Public | Lists registered business domain packs (`DomainOut[]`) | `backend/api/v1/endpoints/workspaces.py` |
| `POST` | `/api/v1/workspaces` | Bearer JWT (`create_workspace`) | Creates a workspace & rotates session into it | `backend/api/v1/endpoints/workspaces.py` |
| `GET` | `/api/v1/workspace/numbers` | Bearer JWT (`owner`) | Lists operator WhatsApp numbers (`primary`, `owner`, `agent`) | `backend/api/v1/endpoints/workspaces.py` |
| `POST` | `/api/v1/workspace/numbers` | Bearer JWT (`primary owner`) | Invites phone with `JOIN <code>` (cap: 3 unverified / 10 verified) | `backend/api/v1/endpoints/workspaces.py` |
| `DELETE` | `/api/v1/workspace/numbers/{id}` | Bearer JWT (`primary owner`) | Revokes operator access (cannot remove primary owner) | `backend/api/v1/endpoints/workspaces.py` |
| `POST` | `/api/v1/workspace/numbers/{id}/make-primary` | Bearer JWT (`primary owner`) | Transfers primary owner role to another active dashboard owner | `backend/api/v1/endpoints/workspaces.py` |
| `GET` | `/api/v1/workspace/verification` | Bearer JWT (`owner`) | Workspace CNIC verification status & cap tier (20 $\rightarrow$ 500 items, 3 $\rightarrow$ 10 numbers) | `backend/api/v1/endpoints/workspaces.py` |
| `POST` | `/api/v1/workspace/verification` | Bearer JWT (`primary owner`) | `multipart/form-data` CNIC upload (`cnic_number`, `cnic_front`, `cnic_back`, `selfie_with_cnic?`) | `backend/api/v1/endpoints/workspaces.py` |
| `GET` | `/api/v1/admin/verifications` | Bearer JWT (`platform_admin`) | Lists CNIC submissions by `status` (`pending` / `verified` / `rejected`) | `backend/api/v1/endpoints/admin.py` |
| `GET` | `/api/v1/admin/verifications/{id}` | Bearer JWT (`platform_admin`) | Decrypts CNIC number & returns photo metadata (audit-logged) | `backend/api/v1/endpoints/admin.py` |
| `GET` | `/api/v1/admin/verifications/{id}/photos/{index}` | Bearer JWT (`platform_admin`) | Streams protected `image/jpeg` photo | `backend/api/v1/endpoints/admin.py` |
| `POST` | `/api/v1/admin/verifications/{id}/approve` | Bearer JWT (`platform_admin`) | Marks workspace `verified` & notifies owner | `backend/api/v1/endpoints/admin.py` |
| `POST` | `/api/v1/admin/verifications/{id}/reject` | Bearer JWT (`platform_admin`) | Rejects with `reason` (`3–500` chars) & notifies owner | `backend/api/v1/endpoints/admin.py` |
| `PUT` | `/api/v1/admin/workspaces/{id}/whatsapp-channel` | Bearer JWT (`platform_admin`) | *(Phase 2 S4)* Binds `whatsapp_phone_number_id` to tenant webhook routing | `backend/api/v1/endpoints/admin.py` |
| `GET` | `/api/v1/approvals` | Bearer JWT (`owner` / `admin`) | Pending maker-checker proposals submitted by workspace agents | `backend/api/v1/endpoints/approvals.py` |
| `POST` | `/api/v1/approvals/{code}/approve` | Bearer JWT (`owner` / `admin`) | Applies proposal; Phase 2 returns `data: { code, decision: "approved" \| "failed" }` | `backend/api/v1/endpoints/approvals.py` |
| `POST` | `/api/v1/approvals/{code}/reject` | Bearer JWT (`owner` / `admin`) | Discards proposal; Phase 2 returns `data: { code, decision: "rejected" }` | `backend/api/v1/endpoints/approvals.py` |
| `GET` | `/api/v1/fields` | Bearer JWT (Tenant) | Lists active `EntityFieldDefinition` records (`text`, `number`, `boolean`, `select`, `multi_select`, `reference`, `date`) | `backend/api/v1/endpoints/fields.py` |
| `POST/PUT/PATCH/DELETE` | `/api/v1/fields/*` | Bearer JWT (`owner` enforced in Phase 2 S16) | Full dynamic schema CRUD; supports `validation_rules.internal` buyer privacy | `backend/api/v1/endpoints/fields.py` |
| `GET` | `/api/v1/properties` | Bearer JWT (Tenant) | Lists properties (`status` defaults to `"available"` when omitted; Phase 2 adds `meta.pagination`) | `backend/api/v1/endpoints/properties.py` |
| `GET/POST/PATCH/DELETE` | `/api/v1/properties/*` | Bearer JWT (Tenant) | CRUD + active-item quota (`QUOTA_EXCEEDED`); agent writes hold `202` pending approval (`status` in `main`, `state` in Phase 2) | `backend/api/v1/endpoints/properties.py` |
| `GET` | `/api/v1/memory/metrics` | Bearer JWT (Tenant) | Hybrid memory token & latency metrics (`500 INTERNAL_ERROR` on failure in Phase 2 S9) | `backend/api/v1/endpoints/memory_metrics.py` |
| `GET` / `DELETE` | `/api/v1/memory/preferences/{sender_phone}` | Bearer JWT (Tenant) | Read or soft-deactivate buyer durable preference | `backend/api/v1/endpoints/memory_metrics.py` |
| `GET` | `/api/v1/memory/conversations/{sender_phone}` | Bearer JWT (Tenant) | Archived conversation summaries | `backend/api/v1/endpoints/memory_metrics.py` |
| `GET` | `/api/v1/calendar/bookings/{token}.ics` | Signed HMAC Token | Downloads RFC 5545 calendar event | `backend/api/v1/endpoints/calendar.py` |
| `GET` / `POST` | `/api/v1/webhooks/whatsapp` | Meta verify token / `X-Hub-Signature-256` | Meta Cloud API inbound verification & message ingress | `backend/api/v1/endpoints/whatsapp.py` |

---

## 3. Dual-Contract Response Standard (Main vs Phase 2)

- **Main (`3f4a901`):** Returns unwrapped Pydantic objects/lists on `/auth`, `/workspaces`, `/workspace/*`, `/admin`, `/fields`, `/properties`, `{ status, message }` on `/approvals`, `202 { status: "pending_approval", ... }` for agent property writes, and `StandardResponse` on `/memory/*` and errors (`error`, `error_code`, `data`).
- **Phase 2 (`feat/phase2-api-format@1f6cfde`):** Wraps every JSON `/api/v1` route in:
  - Success: `{"status": "success", "message": "...", "data": ..., "meta": {"request_id": "...", "total" | "pagination"?}}`
  - Error: `{"status": "error", "message": "...", "data": null, "error": {"code": "...", "details": [...], ...}, "meta": {"request_id": "..."}}`
- The frontend transport in `src/lib/api/client.ts` (`unwrap`, `unwrapEnvelope`, `backendFetch`, `backendFetchEnvelope`) supports **both** contracts automatically.
