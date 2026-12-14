# Implementation

## Runtime

Vite builds index.html and dist/assets. The application is client-only. src/main.tsx mounts TanStack Router using createHashHistory. The router plugin generates src/routeTree.gen.ts on build. Routes split at the page boundary. The root provides shared React state, the persistent scene, navigation, notices and the footer.

| Hash | Route file | Chapter and controls |
| --- | --- | --- |
| #/ | src/routes/index.tsx | Discovery, catalogue, combined search, filters, sorting, favourites, recommendations and booking |
| #/wallet | src/routes/wallet.tsx | Exchange, running balance, ledger filters, credit breakdown, all-entry CSV |
| #/sessions | src/routes/sessions.tsx | Journey, timeline, calendar, cancellation and rating |
| #/mentor | src/routes/mentor.tsx | Atelier, publishing, incoming sessions, completions, teaching milestones and ranking |

## Integrity

- src/lib/skillswap/types.ts defines members, offers, individual slot IDs, bookings, ledger entries, ratings and preferences. Bookings retain the cost, start, duration and both parties.
- data.ts creates seven fictional members and 20 offers. Dates are relative to first load or confirmed reset. Historical sessions get separate slot IDs. Reset regenerates the entire demo. Old saves with mismatched seed times receive matching slots without deleting user bookings.
- store.tsx reads skillswap-state-v1 from localStorage. A ref serializes commands before the next React commit. Switching members changes the ID in shared state. Storage failures surface a warning. There is no multi-tab locking or server synchronization.
- rules.ts owns all scheduling and credit mutations. Bookings require a different mentor, future unoccupied slot, fewer than three active bookings, sufficient credits and no learner interval overlap. Two intervals overlap when each starts before the other ends. Adjacent lessons are allowed. The UI rechecks current state and real time on confirm. Creation requires a valid category, level, 30 or 60 minutes, integer cost 1–5, and distinct future slots within 168 hours.
- getBalance derives 10 plus signed entries. A booking debits the learner immediately. Only its mentor can complete a Booked session once the scheduled start is reached. That action credits the original cost. A cancellation releases occupancy, records even a zero refund and returns all credits at least two hours before start. Otherwise the refund is half rounded down. A learner can rate a completed booking once with a whole number from 1 to 5.
- creditTotals adds wallets, original costs of Booked sessions and cancelled costs less actual refunds. The last term is a system reserve, a project decision because the brief does not assign a recipient. The Wallet disclosure shows the resulting total versus issuance. Charts and CSV use actual transactions. Only newly appended nonzero transactions trigger transfer animations. Recommendations use booking categories and rank by community ratings.

## Live scene

AppShell owns HeroScene and a single lazily imported Three.js WebGLRenderer. src/atlas/world.ts maps routes to eye, focus and width tuples in landscape and portrait. Damped motion bows outward over the water. Scroll and pointer displacement leave native scrolling intact. Buttons project from the scene with Vector3.project. Wallet rotation accepts drag, touch and arrow keys. The spine, turning pages, meridian, gimbal and coin have independent pivots. Motion is computed at runtime.

src/atlas/materials.ts uses world coordinates for plaster variation, angle-dependent pearl tint, a local PMREM studio environment for metals, sky noise and a distortion shader over a mirrored camera pass. Blender bakes contact shading into vertex colours. Shadow and reflection targets shrink on small screens. Rendering skips hidden and offscreen frames. Pixel ratio is capped and can fall to 1 after sustained slow frames. Reduced motion freezes environmental time, renders on demand and preserves manual token rotation.

The initial geometry budget is 1.25 MB for the coast, with a poster under 230 KB. The mint and studio load on demand. GLB decoding uses the bundled Three.js Meshopt decoder. Poster images come from the live renderer. Asset URLs use the Vite base or imports. A failed context or model load shows an explicit still view and retry action. HTML controls remain usable.

## Checks and limits

See README for commands. The Vitest suites cover routing, domain boundaries and state remounts. qa/smoke.mjs exercises the production UI in isolated Chrome contexts including disabled WebGL. qa/record.mjs captures real navigation. Artificial dates are supplied only to pure functions in tests. Saved availability ages in real time. No sign-in, video service, remote database or server is involved.
