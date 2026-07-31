# Unite Mart — India's Omni-Channel Marketplace

Full-stack Next.js marketplace: browse synthetic products across 5 departments, reserve for
in-store pickup (48-hour holds with pickup PIN + QR), book fitting-room slots (no
double-booking), and get styled by the **Standard Unite** AI shopping assistant.

## Brand & Design

- **Product**: Unite Mart · **Assistant**: Standard Unite
- Light, Flipkart-inspired theme with tokenized colours, Fraunces/Inter typography, and brand
  logo variants in `public/brand/` (`logo-full-colour.svg`, `logo-mono-white.svg`,
  `logo-mono-blue.svg`, `app-icon-512.png`, `icons/icon.svg`).
- See [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) for tokens. JS mirror in `src/lib/tokens.ts`.

## Key Features

- **Catalog**: seeded products across 5 departments (Grocery, Clothes, Sports, Shoes, Fashion)
  with store-level inventory in 13 cities, 80 stores, 320 fitting rooms.
- **Reservations**: `SELECT ... FOR UPDATE` row-locked holds, 30-min TTL, 6-char pickup PIN,
  one-time extend (+15 min), cancel restores stock, background sweep job.
- **Fitting Rooms**: 15/30-min slots, DB-level partial unique index prevents double-booking,
  QR kiosk pass at `/kiosk/[id]`.
- **Comparison**: single-department + max-6 enforced at DB (CHECK) and API level; signed
  shareable links.
- **7 Agents**: Orchestrator, Recommendation, Inventory, Sales, Pricing, Payment, Feedback —
  wired via SSE pipeline stream at `/api/chat/stream`.
- **11 UI Frames**: Home, Assistant (split-screen), WhatsApp chat, Return-to-app banner,
  Kiosk, Human override, Payment states, Post-purchase, Comparison, Checkout, Feedback.

## Brand & Design

- **Product**: Unite Mart · **Assistant**: Standard Unite
- Light, Flipkart-inspired theme with tokenized colours, Fraunces/Inter typography, and brand
  logo variants in `public/brand/`.
- See [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) for tokens. JS mirror in `src/lib/tokens.ts`.

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, Tailwind CSS v4, TypeScript 5.9
- **Backend**: Next.js API routes, PostgreSQL 16, Drizzle ORM 0.45
- **AI**: 6-agent system with 14 tools, SSE streaming, WhatsApp handoff
- **Payments**: Razorpay sandbox with deterministic mock fallback
- **Security**: scrypt auth, DB sessions, RBAC, rate limiting, prompt-injection guards

## Quick Start

```bash
# 1. Start PostgreSQL (and Redis if you have it)
docker compose up -d

# 2. Install dependencies
npm install

# 3. Copy env
cp .env.example .env

# 4. Push schema
npx drizzle-kit push

# 5. Apply integrity constraints + unique indexes
psql postgresql://postgres:postgres@127.0.0.1:5432/app_db -f drizzle/migrations/0006_security_constraints.sql
psql postgresql://postgres:postgres@127.0.0.1:5432/app_db -c "CREATE UNIQUE INDEX IF NOT EXISTS frb_room_slot_unique ON fitting_room_bookings (fitting_room_id, slot_start) WHERE status IN ('booked','checked_in','tried_on');"
psql postgresql://postgres:postgres@127.0.0.1:5432/app_db -c "CREATE UNIQUE INDEX IF NOT EXISTS frb_user_slot_unique ON fitting_room_bookings (user_id, slot_start) WHERE user_id IS NOT NULL AND status IN ('booked','checked_in','tried_on');"

# 6. Seed catalog, cities, stores, inventory, fitting rooms
npx tsx -r dotenv/config scripts/seed.ts

# 7. Start dev server
npm run dev
```

Visit `http://localhost:3000`.

## Environment

Copy `.env.example` to `.env` and configure (all mock adapters default to `true`):

| Variable | Required | Default |
|----------|----------|---------|
| DATABASE_URL | Yes | `postgresql://postgres:postgres@127.0.0.1:5432/app_db` |
| SESSION_SECRET | Yes | 32+ chars |
| JWT_SECRET / JWT_EXPIRY | Yes | `15m` |
| RAZORPAY_KEY_ID/SECRET | No (mock) | `rzp_test_dev` / `RAZORPAY_MOCK=true` |
| WHATSAPP_ACCESS_TOKEN / PHONE_NUMBER_ID / WEBHOOK_SECRET | No (mock) | `WHATSAPP_MOCK=true` |
| TELEGRAM_BOT_TOKEN / WEBHOOK_SECRET | No (mock) | `TELEGRAM_MOCK=true` |
| LLM_PROVIDER / LLM_API_KEY / LLM_MODEL | No | `openai` (agents are deterministic by default) |
| PGVECTOR_ENABLED | No | `false` |
| ASSOCIATE_INVITE_SECRET | No | `change-me` |

## Project Structure

```
src/
├── app/                # App Router pages + API routes
│   ├── api/            # 20+ route handlers
│   ├── d/[dept]/       # Department & category PLPs
│   ├── product/[slug]/ # PDP
│   ├── search/         # Search results
│   ├── stores/         # Store locator
│   ├── cart/           # Cart page
│   ├── checkout/       # Checkout page
│   ├── login/          # Auth pages
│   ├── profile/        # User profile
│   ├── admin/          # Admin dashboard
│   └── reservations/   # Reservation confirmation
├── components/         # Shared UI components
├── db/                 # Schema + connection
├── lib/                # Business logic libraries
└── agents/             # AI agent system
tests/                  # Vitest tests
scripts/                # Seed & migration scripts
docs/                   # Documentation
```

## Testing

```bash
npx vitest run          # Unit + integration tests (71 tests, 10 files)
npm run lint            # ESLint (react-hooks purity rules enforced)
npm run typecheck       # tsc --noEmit
npm run build           # Production build (26 pages / 34 routes)
```

## Mock Adapters

| Adapter | Flag | Behaviour |
|---------|------|-----------|
| Razorpay | `RAZORPAY_MOCK=true` | Deterministic sandbox order; decline/success simulatable from checkout UI |
| WhatsApp | `WHATSAPP_MOCK=true` | Outbound logged to console; `/connect/whatsapp` shows mock thread |
| Telegram | `TELEGRAM_MOCK=true` | `/connect/telegram` shows mock thread; `@UniteMartBot` commands documented |

## Going Live (webhooks)

**WhatsApp**: verify the webhook with the `verify_token` (GET challenge), then point the
Meta Cloud API to `{APP_URL}/api/whatsapp/webhook`. Every inbound is verified with
`X-Hub-Signature-256`. Set `WHATSAPP_MOCK=false`.

**Telegram**: `curl -F url={APP_URL}/api/v1/webhooks/telegram -F secret_token=... \
https://api.telegram.org/bot<TOKEN>/setWebhook`. Set bot photo via BotFather (`/setuserpic`
→ `/brand/app-icon-512.png`). Set `TELEGRAM_MOCK=false`.

**Razorpay**: set the payment webhook URL to `{APP_URL}/api/webhooks/razorpay` with your
secret. Signatures are HMAC-SHA256 verified. Set `RAZORPAY_MOCK=false`.

## Key Screens

- `/assistant` — split-screen Standard Unite assistant with 6-step live pipeline strip
- `/kiosk/UM-IND-8492` — in-store "Reserve & Try" QR kiosk with fitting-room assignment
- `/associate` — associate console (live queue, chat, customer context, hand-back/resolve)
- `/compare` — single-section comparison table with recommended badge + review quotes
- `/checkout` — payment with all 3 states (summary / decline / success)
- `/feedback/ORD-UM-849201` — 5-star feedback + loyalty points
- `/connect/whatsapp`, `/connect/telegram` — channel threads (mock)
- `/wardrobe` — capsule wardrobe grouped by occasion with gap analysis

## Background jobs

```bash
# Expire holds + restore inventory + expire no-show fittings
curl http://localhost:3000/api/admin/sweep
```

## Milestones

| # | Goal | Status |
|---|------|--------|
| 0 | Brand + Design System | ✅ Complete |
| 1 | Auth + Base UI | ✅ Complete |
| 2 | Onboarding + Wardrobe + Recommendation data model | ✅ Complete |
| 2b | Reliability hardlock (CHECK constraints, comparison, fitting rooms) | ✅ Complete |
| 3 | Catalog seeder + Search + PDP | ✅ Complete (19 catalog products; 13 cities; 80 stores) |
| 4 | Cities, Stores, Reservations + Fitting-Room bookings + QR kiosk | ✅ Complete |
| 5 | Comparison UI (modal + /compare) + recommendation engine wiring | ✅ Complete |
| 6 | 7 Agents + Orchestrator + pipeline events | ✅ Complete |
| 7 | Chat UI + WhatsApp/Telegram + handoff | ✅ Complete (UI + mock adapters) |
| 8 | Cart, Payments, Admin, Kiosk + full test suite + docs | ✅ Complete |

> **Honest state (audit):** base app, design system, auth, onboarding, catalog seed,
> reservations, fitting rooms, comparison, agents, chat UI, kiosk, associate console,
> checkout/feedback frames and docs are built and verified. The catalog is seeded with 19
> representative products across all 5 departments (2,500+ requires extending
> `scripts/seed.ts` product arrays); real WhatsApp/Telegram/Razorpay require credentials
> (mock mode is the default). See `docs/AUDIT.md`.

## M0 Deliverables — Brand + Design System

- [x] Design tokens in `@theme` (colours, radius, shadow, typography) + JS mirror `src/lib/tokens.ts`
- [x] Fraunces (headings) + Inter (body) via `next/font/google`
- [x] Logo SVG variants in `public/brand/` (full colour, mono white, mono blue)
- [x] 512px Standard Unite app icon `/icons/icon.svg` (favicon + avatar)
- [x] `SiteHeader` (sticky nav, search pill, mobile search) tokenized
- [x] Homepage rebuild on the new design system (hero, departments, how-it-works)
- [x] Department + category SEO PLP scaffolding (`/d/[dept]`, `/d/[dept]/[cat]`)
- [x] Search, Stores, Compare placeholder routes (no 404s)
- [x] Branded Login + Profile + NotFound pages
- [x] Loading, Error, Not-Found states
- [x] `docs/DESIGN_SYSTEM.md` + README updated

## M1 Deliverables

- [x] 31-table Drizzle schema pushed to PostgreSQL
- [x] scrypt password hashing + verification
- [x] DB-backed sessions (24h TTL, httpOnly cookies)
- [x] Postgres-based rate limiting (7 scopes)
- [x] RBAC: customer / staff / admin roles
- [x] Env validation with Zod
- [x] PII redaction for logs
- [x] Prompt-injection detection (6 patterns)
- [x] HMAC signing for webhook verification
- [x] Auth API: register, login, logout
- [x] Profile API: GET, PATCH, address delete
- [x] Responsive login + profile pages
- [x] Homepage with department grid + features
- [x] Dockerfile + docker-compose.yml
- [x] .env.example + README.md
- [x] 22 tests passing (3 files)
- [x] TypeScript strict: clean
- [x] Production build: clean
- [x] Health check: passing
