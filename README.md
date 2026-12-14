# SkillSwap · The Living Atlas

**Designed & Developed by Mohd Umair**  
**Roll No. 2601010039**

[Open SkillSwap on GitHub Pages](https://mohdumair015.github.io/skillswap-studio/) · [Exam demonstration](DEMO.md) · [AI development reflection](REFLECTION.md)

Students exchange skills using time credits. Each member begins with 10. Try booking Python Fundamentals as Noah, then switch to Zoya to complete a teaching session. The seven demo members share one browser's records. No sign-in, payment, server, API key or 3D editor is required.

![Discovery in Chrome, showing the open book above a waterfront staircase](docs/discovery.webp)

| [Wallet](https://mohdumair015.github.io/skillswap-studio/#/wallet) | [Mentor Desk](https://mohdumair015.github.io/skillswap-studio/#/mentor) |
| --- | --- |
| ![Embossed SkillSwap time credit](docs/wallet.webp) | ![Studio with books and an armillary](docs/mentor.webp) |

[Mobile view](docs/mobile.webp) · [Catalogue](docs/catalogue.webp) · [Earlier Lovable design](docs/baseline.webp)

## What you can do

- Find 20 seeded skills across eight categories. Combine title or mentor search with category, level and cost or rating order. Save favourites and discover related categories.
- Choose an open slot and preview its cost. The rules prevent self-booking, occupied or past slots, unaffordable sessions, overlapping learner sessions and a fourth active booking.
- Review the wallet, running balance, bookings, earnings, refunds and system-wide credit breakdown. Filter the ledger or export it to CSV.
- Use [My Sessions](https://mohdumair015.github.io/skillswap-studio/#/sessions) to inspect a calendar, cancel with a refund preview and leave one rating per completed booking.
- Publish offers with future slots, manage incoming lessons and complete a started lesson to earn credits. See milestones and the mentor ranking.
- Change demo member or theme, refresh to resume, or confirm Reset demo data in the avatar menu.

## Architecture

React 19, TypeScript, Vite, TanStack Router hash history, Tailwind CSS, Radix UI, Motion, Recharts, Three.js and Vitest. The React provider calls pure operations in src/lib/skillswap/rules.ts. Each balance is 10 plus the signed ledger. Active bookings hold credits until completion or cancellation. A late cancellation returns half rounded down, with the remainder retained in a system reserve.

A persistent WebGL scene connects the four destinations. Drag the credit or focus it and use the arrow keys. Blender-authored meshes are compressed as three GLBs. Local posters preserve the visual composition without WebGL. See [implementation notes](IMPLEMENTATION.md), [design direction](DESIGN.md), [handoff and Blender commands](HANDOFF.md) and [asset credits](ASSET_CREDITS.md).

## Run and verify

Use Node 24 and Bun 1.4.5. The lockfile is bun.lock.

```sh
bun install --frozen-lockfile
bun run dev --port 5174
```

Open [the development site](http://localhost:5174/skillswap-studio/). For the deployable application run the following commands.

```sh
bun run test
bun run typecheck
bun run lint
bun run build
bun run preview --port 4174
```

With Chrome installed, run the following from a second terminal. Pass the public site URL instead of the preview URL to repeat the checks on Pages.

```sh
for mode in learner mentor mobile fallback; do
  node qa/smoke.mjs http://localhost:4174/skillswap-studio/ art/build/qa "$mode" || exit 1
done
```

The 33 automated tests passed. TypeScript and the production build passed. ESLint reported zero errors and seven Fast Refresh warnings. Vite flags the lazy Three.js bundle at about 660 KB before compression. Chrome verification used isolated contexts and desktop, tablet and mobile viewport sizes. It covered both WebGL rendering and a forced no-WebGL booking. These checks do not guarantee performance on every GPU or physical phone.

## GitHub Pages

The public repository uses Settings → Pages → GitHub Actions. The [workflow](.github/workflows/pages.yml) installs from the frozen lockfile, tests, type-checks, builds and deploys dist through the official Pages actions on pushes to main or manual dispatch. In GitHub Actions, Vite takes the repository name from `GITHUB_REPOSITORY` to set the Pages base path. Local builds default to `/skillswap-studio/`. Refreshes use hashes and need no server rewrites. Keep the Lovable synchronization instructions in AGENTS.md intact.

## Production tools and scope

ChatGPT assisted with analysis and prompting. Antigravity was tried early. Lovable generated the application foundation. Codex implemented the redesign, Blender scripts, static migration, accounting improvements and tests. The reference selection and design constraints came from Mohd Umair. No AI service runs in the application.

Data is fictional and local to this browser. There is no authentication, shared database, cross-tab locking or live calling. Dates age naturally. Reset restores fresh dates and clears this browser’s demo edits. If browser storage is unavailable, changes last only for the page session.
