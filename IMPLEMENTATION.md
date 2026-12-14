# SkillSwap implementation handoff

## Stack and dependencies

React 19, TypeScript, TanStack Start/Router, Vite, Tailwind CSS v4, Motion, Three.js, `@react-three/fiber` 9, `@react-three/drei` 10, Recharts, date-fns, Lucide, Sonner and Vitest. No runtime backend or secrets are used.

## Routes

| Route | File | Purpose |
| --- | --- | --- |
| `/` | `src/routes/index.tsx` | Marketplace, 3D hero, discovery, filters and recommendations |
| `/wallet` | `src/routes/wallet.tsx` | Credit card, ledger summaries, chart, transaction filters and CSV |
| `/sessions` | `src/routes/sessions.tsx` | Learning timeline, calendar, cancellation and rating |
| `/mentor` | `src/routes/mentor.tsx` | Offers, incoming bookings, completion, milestones and leaderboard |

All four use `ssr: false` because their initial state is browser-persisted and time-relative. Each has route-specific head metadata. The shared shell and footer live in `src/components/AppShell.tsx` and `src/routes/__root.tsx`.

## Project structure and major components

- `src/lib/skillswap/types.ts`: `Member`, `SkillOffer`, `TimeSlot`, `Booking`, `LedgerEntry`, `Rating`, `AppState` and input/result types.
- `src/lib/skillswap/data.ts`: seven fictional members, 20 offers and internally linked bookings, ledger entries and ratings.
- `src/lib/skillswap/rules.ts`: pure central business operations and selectors.
- `src/lib/skillswap/store.tsx`: context provider, member/theme/favourite preferences, actions and localStorage.
- `src/components/HeroScene.tsx`: one lazy WebGL canvas, procedural sculpture and static fallback.
- `src/components/CategoryArtwork.tsx`: eight original inline SVG clay-style illustrations.
- `src/components/SkillCard.tsx`: pointer-depth offer cards and favourites.
- `src/components/BookingDialog.tsx`: overview, time selection, credit preview and confirmed success.
- `src/components/OfferForm.tsx`: validated offer editor and live preview.
- `src/components/Reveal.tsx` / `Confetti.tsx`: reusable motion primitives.

## State and accounting

`SkillSwapProvider` owns the single `AppState`. UI components call context actions; those call pure rule functions and replace state only after success. State persists after each change. Reset creates fresh time-relative seed data after explicit confirmation.

The authoritative wallet selector is `getBalance`: 10 plus all signed ledger rows. Booking creates a negative learner `Booking` entry. Completion creates one positive mentor `Earning` entry. Cancellation creates one `Refund` entry (including a zero-credit record when the floor of half is zero). The forfeited portion is displayed as entering the conceptual system reserve; it is not assigned to the mentor.

Bookings preserve original start, duration and cost. Active slot occupancy is derived from Booked bookings, so cancellation frees a slot without duplicating slot status. Ratings are separate records keyed by booking and offer.

## Seed scenarios

The seed includes Noah with 10 untouched credits; Sofia with a ledger-explained zero balance; Maya with three active bookings, completed/rated/unrated sessions, a refund and teaching earnings; an occupied Digital Illustration offer; Zoya's near-term and completion-ready sessions; and completed teaching records for the leaderboard.

## 3D scene and motion

The hero uses a single R3F canvas with procedural bevelled/curved geometry, matte and metallic materials, directional/rim lighting, local Drei `Lightformer` environment lighting and contact shadows. One scene frame loop coordinates pointer damping, camera parallax, entrance scales, independent object floats and orbital movement. DPR is capped at 1.5, the scene pauses offscreen, reduced motion renders a static frame, and an error boundary supplies the static exchange illustration.

Motion handles route UI entrances, intersection reveals, list layout changes, navigation indicators, dialogs, favourites, counters, rating stars and restrained celebrations. CSS implements the wallet-card perspective and reduced-motion overrides.

## Tests

`src/lib/skillswap/rules.test.ts` covers starting balances, seed reconciliation, deductions, occupied/past/self/overlap/fourth-booking rejection, insufficient credits, all three stated refund examples, slot release, completion permissions/timing/duplicates, rating constraints and offer validation.

## Remaining incomplete functionality

No mandatory brief module is intentionally stubbed. Real multi-user synchronisation, authentication, remote notifications and video calls are outside the requested local-demo architecture.

## Known limitations

- Persistence is browser-local; clearing site data removes demo progress.
- No cross-device state or real mentor/learner messaging exists.
- Previously persisted seed slots age naturally and can become past; Reset Demo regenerates relative availability.
- GPU frame rate and real-device graphics drivers cannot be guaranteed by software-rendered sandbox verification.

See HANDOFF.md for the migration log and original renderer diagnosis.
