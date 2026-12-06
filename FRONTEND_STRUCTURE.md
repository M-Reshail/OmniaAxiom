# 🌐 OmniAxiom Frontend — Folder Structure & File Inventory

This document provides a complete inventory of the **OmniAxiom** frontend architecture, App Router pages (22 page routes), reusable components, state providers, API modules, and tests.

---

## 📁 1. Directory Tree Overview

```text
frontend/
├── next.config.mjs                    # Next.js config, optimizePackageImports & 127.0.0.1:8000 rewrites
├── next-env.d.ts                      # TypeScript declarations for Next.js
├── package.json                       # Dependencies, scripts, and package metadata
├── postcss.config.js                  # PostCSS plugins (Tailwind & Autoprefixer)
├── tailwind.config.ts                 # Tailwind configuration with Warm Beige & Dark Slate tokens
├── tsconfig.json                      # TypeScript configuration with @/* path aliases
├── FRONTEND_STRUCTURE.md              # Complete frontend directory & file inventory (this file)
├── README.md                          # Architecture, auth, env flags, and run guide
├── BACKEND_AUDIT.md                   # Backend API & model audit reference
├── BACKEND_MAP.md                     # Frontend-to-backend route & envelope mapping
├── BACKEND_WISHLIST.md                # Remaining unexposed REST endpoints specification
├── FRONTEND_GAP_REPORT.md             # Gap audit & resolution status
├── tools/
│   ├── mock_backend.mjs               # Offline contract test server (port 8000)
│   └── qa_capture.mjs                 # Playwright screenshot & console verification script
└── src/
    ├── app/                           # Next.js 14 App Router (22 Page Routes + Layout/Boundaries)
    │   ├── layout.tsx                 # Root layout (QueryProvider → AuthProvider → ToastProvider → ThemeProvider → AppProvider → AppShell)
    │   ├── loading.tsx                # Instant route transition skeleton boundary
    │   ├── error.tsx                  # Global error boundary
    │   ├── not-found.tsx              # Custom 404 page
    │   ├── page.tsx                   # / — Public Product Showcase
    │   ├── pricing/page.tsx           # /pricing — Public Pricing Tiers
    │   ├── contact/page.tsx           # /contact — Contact & Demo Inquiry
    │   ├── dashboard/page.tsx         # /dashboard — Overview Mission Control Dashboard
    │   ├── login/page.tsx             # /login — Passwordless WhatsApp Sign-In (+ S1 password check) & Email/Phone login
    │   ├── register/page.tsx          # /register — Owner & Agency registration + domain & WA setup
    │   ├── conversations/page.tsx     # /conversations — WhatsApp chat preview & live Memory Inspector
    │   ├── visits/page.tsx            # /visits — Site Visits manager (Table/Agenda, Reassign, Reschedule, Cancel, .ics)
    │   ├── calendar/page.tsx          # /calendar — Live signed-token .ics fetcher/downloader & agenda
    │   ├── approvals/page.tsx         # /approvals — Live Maker-Checker approve/reject queue (`/api/v1/approvals`)
    │   ├── tenants/page.tsx           # /tenants — Real workspace creation/switching + demo org switcher
    │   ├── domains/page.tsx           # /domains — Domain verticals & full dynamic JSONB schema CRUD (`OWNER_REQUIRED` writes)
    │   ├── inventory/page.tsx         # /inventory — Full property CRUD, `meta.pagination`, `QUOTA_EXCEEDED`, `202 pending_approval`, `multi_select`
    │   ├── documents/page.tsx         # /documents — Knowledge Base documents & chunk retirement preview
    │   ├── agents/page.tsx            # /agents — Autonomous AI agents & persona inspector
    │   ├── channels/page.tsx          # /channels — Live tenant WA binding + WABA/Webhook hub
    │   ├── activity/page.tsx          # /activity — Platform audit & transaction logs
    │   ├── monitoring/page.tsx        # /monitoring — Live /health & /api/v1/memory/metrics telemetry
    │   ├── diagnostics/page.tsx       # /diagnostics — Live buyer preference lookup/delete, summaries & SLM playground
    │   ├── team/page.tsx              # /team — Live operator numbers (`JOIN <code>`, primary transfer, revoke)
    │   ├── settings/page.tsx          # /settings — Profile, phone security, requirements, CNIC verification card & Data mode
    │   └── admin/page.tsx             # /admin — Platform Staff Console (CNIC review queue + S4 Meta channel binding)
    ├── components/
    │   ├── auth/                      # Onboarding Banner & Modal
    │   │   ├── WhatsAppOnboardingBanner.tsx
    │   │   └── WhatsAppOnboardingModal.tsx
    │   ├── settings/                  # Verification card
    │   │   └── BusinessVerificationCard.tsx
    │   ├── common/                    # Reusable UI Primitives & Utilities
    │   │   ├── Badge.tsx
    │   │   ├── Button.tsx
    │   │   ├── Card.tsx
    │   │   ├── DemoBanner.tsx
    │   │   ├── EmptyState.tsx
    │   │   ├── ErrorState.tsx
    │   │   ├── Modal.tsx
    │   │   ├── Skeleton.tsx
    │   │   ├── SourceBadge.tsx
    │   │   ├── StatCard.tsx
    │   │   └── ThemeToggle.tsx
    │   ├── dashboard/                 # Overview Dashboard Widgets
    │   │   ├── AgentStatusGrid.tsx
    │   │   ├── ConversationVolumeChart.tsx
    │   │   ├── DomainBreakdownChart.tsx
    │   │   └── RecentActivityFeed.tsx
    │   └── layout/                    # Persistent Shell Components
    │       ├── AppShell.tsx
    │       ├── Header.tsx
    │       └── Sidebar.tsx            # Optimistic active state + hover prefetch across all navigation links
    ├── context/                       # React Context State Providers
    │   ├── AppContext.tsx             # Active tenant (synced to JWT), domain scope, Demo/Live mode, health ping
    │   ├── AuthContext.tsx            # JWT Bearer session, /auth/me hydration, login/register/logout, demo fallback
    │   ├── ThemeContext.tsx           # Light (Warm Beige) / Dark (Dark Slate) persistence
    │   └── ToastContext.tsx           # Floating toast notifications queue
    ├── lib/
    │   ├── api/                       # Typed API Layer (17 Resource Modules + Client + Tests)
    │   │   ├── client.ts              # Bearer injection, 401 single-flight refresh, dual Envelope/StandardResponse unwrap
    │   │   ├── api.test.ts            # URL scoping, fixture Zod parsing, schema error extraction tests
    │   │   ├── contracts.test.ts      # Backend contract & Phase 2 Envelope tests
    │   │   ├── admin/                 # Platform admin CNIC review & S4 Meta channel binding
    │   │   ├── auth/                  # register, login, start, challenges (S1), refresh, logout, me, requirements, profile, phone, wa-number
    │   │   ├── activity/
    │   │   ├── agents/
    │   │   ├── approvals/             # GET/POST /api/v1/approvals/{code}/approve|reject
    │   │   ├── calendar/              # /api/v1/calendar/bookings/{token}.ics
    │   │   ├── channels/
    │   │   ├── conversations/
    │   │   ├── dashboard/
    │   │   ├── documents/
    │   │   ├── fields/                # GET, POST, PATCH/PUT, DELETE /api/v1/fields
    │   │   ├── fixtures/              # JSON/ICS test fixtures & openapi.json
    │   │   ├── health/                # /backend-health -> /health
    │   │   ├── intent/                # Demo simulation (/api/v1/intent/extract unmounted in main, removed in Phase 2)
    │   │   ├── memory/                # /api/v1/memory/metrics, preferences/{phone}, conversations/{phone}
    │   │   ├── properties/            # GET (multi-status + filters + meta.pagination), POST, PATCH, DELETE (incl. 202)
    │   │   ├── team/                  # /api/v1/workspace/numbers (invite, revoke, make-primary)
    │   │   ├── tenants/
    │   │   ├── verification/          # GET/POST /api/v1/workspace/verification (CNIC upload & status)
    │   │   └── visits/
    │   ├── providers/
    │   │   └── QueryProvider.tsx      # TanStack Query v5 provider
    │   └── utils/
    │       ├── format.ts              # PKR Lac/Crore currency formatting (formatPKR)
    │       └── format.test.ts
    ├── services/                      # Legacy service helpers (retained unused)
    │   ├── api.ts
    │   └── mockData.ts
    ├── styles/
    │   └── globals.css                # Warm Beige & Dark Slate CSS custom properties
    └── types/
        └── index.ts                   # Shared TypeScript interfaces
```

---

## 🛠️ 2. Technology Stack & Verification Status

- **Framework:** Next.js `14.2.35` (React `18.3.1`, App Router)
- **Language:** TypeScript `5.9.3` (strict mode, `npx tsc --noEmit` passing with 0 errors)
- **Data Fetching & Validation:** TanStack Query `^5.105.0`, Zod `^4.6.7`
- **Styling & Charts:** Tailwind CSS `3.4.19`, Lucide React `0.453.0`, Recharts `2.15.4`
- **Testing:** Vitest `5.0.5` (**4 test files, 33 tests passing**), Playwright `^1.64.1`
- **Build Status:** `next build` compiling **25/25 static pages (22 page routes + `/_not-found`)** cleanly with zero errors.

---

## 🚀 3. Quick Run Commands

```powershell
cd d:\OmniAxiom\frontend

# Development server (http://localhost:3000)
npm run dev

# Unit & contract tests (Vitest)
npm test

# Type check
npx tsc --noEmit

# Production build & start
npm run build
npm run start
```
