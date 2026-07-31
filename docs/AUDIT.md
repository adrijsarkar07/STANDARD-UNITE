# Unite Mart — Reliability & Definition-of-Done Audit

Real results from `npx next typegen`, `npm exec tsc -- --noEmit`, `npm run lint`,
`npx vitest run` and `npm run build` (run during this work).

## Verified-GREEN (real command output)

| Check | Result |
|-------|--------|
| `npx next typegen` | ✓ Types generated |
| `npm exec tsc -- --noEmit --pretty false` | ✓ clean |
| `npm run lint` (eslint 9 / next) | ✓ 0 errors |
| `npm run build` | ✓ 20 routes compiled |
| `npx vitest run` | ✓ **57 tests / 8 files** passing |

## Defects found & fixed this pass

1. **Broken unit test: budget parsing.** `parseBudget("₹1000 – ₹2000")` returned
   `null`. The regex did not tolerate the `₹` symbol before the second value.
   Fixed in `src/lib/money.ts` (added optional `₹|Rs.` before the 2nd number, plus
   `[–—]`/`to` separators). Tests now green.

## Reliability hardlock added (highest-priority, additive, no rewrites)

1. **`inventory.quantity >= 0`** CHECK — the core overselling guard.
2. **`inventory_holds.quantity > 0 AND expires_at > created_at`** CHECK.
3. **`reservations` quantity>0 + status IN (reserved,picked_up,cancelled,expired)**.
4. **`payments` amount>0 + status IN (created,pending,paid,failed,refunded)** — idempotency foundation.
5. **`order_items.quantity > 0`**.
6. **`comparison_sets.item_count BETWEEN 0 AND 6`** — the strict "max 6" rule at DB level.
7. **`fitting_room_bookings`** slot ordering + status values; unique `frb_user_slot_uq`
   prevents a user double-booking the same slot.

New tables added: `comparison_sets`, `comparison_items`, `fitting_rooms`,
`fitting_room_bookings`. New service `src/lib/comparison.ts` enforces the single-section
rule + max-6 + signed shareable links (cross-channel persistence). New API `/api/compare`.
Migration: `drizzle/migrations/0006_security_constraints.sql`.

New tests: `tests/reliability/constraints.test.ts`, `tests/reliability/comparison.test.ts`.

## Known gaps (NOT yet implemented — no rewrite performed)

- **Catalog empty** (0 products/stores/inventory). Product/listing/commerce pages render
  empty scaffolds until `scripts/seed.ts` (M3) runs.
- **No triggers/functions** for hold-release/reservation-expiry side-effects (schema only).
- **No seed script, migration folder** beyond 0006; no OTP auth (email/password only).
- **Agents/chat/WhatsApp/Telegram/Razorpay/feedback/loyalty** — not yet built.
- **No rate-limit for an OTP scope** (login/register exist; phone OTP does not).

## Design-token compliance

All built pages consume tokens (`src/app/globals.css` `@theme` + `src/lib/tokens.ts`).
The 11 design frames from the brief are **not all built** — HOME, ASSISTANT, LOGIN,
ONBOARDING, WARDROBE, PROFILE, COMPARE, and base listing pages exist. The WhatsApp/kiosk/
human-override/payment/post-purchase/feedback frames are pending catalog+commerce wiring.
