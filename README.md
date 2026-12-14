# SkillSwap

**Your knowledge is your currency.**

SkillSwap is a peer-to-peer student skill exchange where members teach what they know, learn what they need, and exchange time credits instead of money. Every member starts with 10 credits.

**Designed & Developed by Mohd Umair**  
**Roll No. 2601010039**

## Technology stack

- React 19 and TypeScript
- TanStack Start / TanStack Router and Vite
- Tailwind CSS v4 with a custom semantic design system
- Three.js, React Three Fiber and Drei for the interactive hero
- Motion for interface and scene-adjacent animation
- Recharts for the wallet running-balance chart
- Lucide React for functional icons
- Vitest for business-rule tests
- Browser localStorage for self-contained demo persistence

## Implemented features

- Responsive marketplace landing page with a live, pointer-responsive WebGL sculpture
- 20 detailed fictional skill offers across eight categories and seven fictional members
- Combined mentor/title search, category and level filters, cost/rating sorting, favourites and category-based recommendations
- Four-stage booking flow with seven-day slot selection, credit preview and confirmation
- Validation for self-booking, occupied/past/overlapping slots, insufficient credits and three active bookings
- Ledger-derived credit wallet with summary values, running-balance chart, activity filters and CSV export
- Booked, Completed and Cancelled session views plus an interactive calendar
- Full/partial cancellation refunds, one-time ratings and live offer rating averages
- Mentor offer creation, incoming bookings, start-time-gated completion, teaching earnings, milestones and leaderboard
- Seven switchable demo members, persistent favourites/preferences/data, light/dark themes and confirmed demo reset
- Reduced-motion support, keyboard-accessible dialogs, mobile navigation and a WebGL fallback

## Run locally

```sh
bun install
bun run dev
```

Run the business-rule tests:

```sh
bunx vitest run src/lib/skillswap/rules.test.ts
```

No backend, account, API key or environment variable is required. Application data is stored in the current browser under `skillswap-state-v1`.

## Architecture overview

- `src/lib/skillswap/types.ts` — shared domain models
- `src/lib/skillswap/data.ts` — time-relative, ledger-consistent fictional seed data
- `src/lib/skillswap/rules.ts` — central credit, booking, cancellation, completion, rating and offer rules
- `src/lib/skillswap/store.tsx` — shared React state and localStorage persistence
- `src/components/HeroScene.tsx` — lazy-loaded procedural 3D illustration
- `src/routes/` — Explore, Wallet, My Sessions and Mentor Desk

The wallet is never an independently mutated number: `balance = 10 + sum(member ledger entries)`. Booked credits are conceptually reserved by their booking; cancellation returns the refundable amount and the remainder is accounted for as forfeited, while only completion creates mentor earnings.

## AI tool attribution

The interface, procedural illustrations, 3D scene, application logic and documentation were generated with assistance from Lovable's AI development agent. No external AI APIs are called by the running application.

## Known limitations

- This is a local demonstration: data is specific to one browser and is not synchronised between devices or real users.
- Demo members are fictional and no authentication is included, as required by the brief.
- Seed dates are generated relative to the first initialisation or last demo reset; existing saved sessions naturally become past over time.
- The static frontend uses TanStack Start in client-rendered mode for these four application routes.
