# SkillSwap handoff

## Baseline · 03822bb
Read the exam PDF and inspected the approved JPG locally in Downloads. Bun 1.4.5, Node 24, Chrome and /Applications/Blender.app/Contents/MacOS/Blender 5.3.1 available. Local scratch files in /tmp/atlas. Frozen install, 15 tests and Nitro build passed. Chrome showed the old procedural sculpture at 759×610 in a 1440px viewport. No GLB requests in that scene. Clock deprecation warning. The first useFrame calls ready even at near-zero scale. Offscreen and reduced motion use demand frames. Suspense is blank, the error fallback is silent. The reported missing scene did not reproduce locally.
Next replace server build with Vite SPA and hash router. Then build the Blender waterfront per DESIGN.md and replace the hero, reconcile seed slot IDs and dates, test all views, publish and verify. Pages currently serves raw main. Preserve AGENTS.md and published history.

## Static deployment
Vite generates the route tree and splits routes. Hash history, subpath-aware HTML and CI in .github/workflows/pages.yml replace Nitro. Local build, typecheck and 15 tests passed. Preview at http://localhost:4174/skillswap-studio/. Verify deployment before claiming it live. Creative work follows.

## Production art
Pages Actions run 49256166109 succeeded, and the public HTML referenced assets under the project path used at the time. Baseline still has old art. Blender scripts in art/ construct the page installation, armillary, reeded two-sided medal, drafting equipment and coast. Run /Applications/Blender.app/Contents/MacOS/Blender -b -t 6 --python-exit-code 1 -P art/atlas.py then sh art/pack.sh. Regenerates ignored art/build/atlas.blend, raw exports and three Cycles previews. Inspected all three. Widened first framing to show more water, adjusted tilt and stairs. Next integrate the live camera, water, metal, scene loading, fallback and functional UI.

## Live integration
One lazy Three.js renderer in AppShell, three Meshopt models, reflected water, shadow map, vertex contact shading, responsive views, route posters and eight Cycles category renders integrated. art/collections.py renders eight thumbnails. Convert with cwebp -q 85. Run node art/posters.mjs with dev server at localhost:5174 to capture eight orientation-specific stills. Chrome rendered all four routes. Adjusted environment intensity after seeing washed-out shading, moved Journey past the foreground column and fixed clipping in the mobile booking grid. Local build, typecheck and original 15 tests pass. Formatting lint pending. Next reconcile seed chronology and holds, exercise the UI and push verified changes.

## Integrity and interaction checks
Noah is the fresh 10-credit default. Maya still has three bookings. Zoya has a 3-credit video lesson starting in one hour and a started Figma lesson to complete. Corrected seed dates and slot relationships and added a loader repair for older saves. The running balance, exact refunds and derived held and forfeited totals are checked in 33 passing Vitest cases. Typecheck and build passed. Lint has seven Fast Refresh warnings in shared exports. Chrome production preview confirmed filtering, fully booked state, purchase, CSV, calendar, wallet rotation, persistent canvas, refresh and full refund. Continue qa/smoke.mjs, verify remaining flows and publish main. Keep the private submission note outside the Git tree.

## Production candidate
Final local preview passed desktop, mobile and fallback modes of qa/smoke.mjs, including refund sizes, mentor earnings, rating, multi-slot publishing, self-booking prevention, theme, reset, direct links, keyboard rotation and WebGL-disabled transactions. Chrome checks covered 375, 768, 1024, 1440 and 1920px. Lint 0 errors and 7 Fast Refresh warnings. TypeScript and 33 tests passed. Vite warns about the lazy 660 KB scene chunk. No known functional blocker. Publish through Actions and rerun against public Pages, then finalize demo guide and submission.

## Public verification · 14 December 2026

**Deployed and checked.** [Public Pages site](https://mohdumair015.github.io/skillswap-studio/) and [successful deployment of application revision 5e5c154](https://github.com/MohdUmair015/skillswap-studio/actions/runs/49259991294). That release used the Vite entry index-Bvt0qqjZ.js. All four Playwright modes passed independently against the public URL without authentication. An earlier long Chrome automation session closed during the run. The learner, mentor, mobile and fallback checks now run independently for repeatability. Verified the booking ID, 10 → 7, member switch, full and partial refunds, valid completion, single rating, multi-slot offer, filters, persistence, CSV download, reset, keyboard token movement, route refresh, reduced motion and a WebGL-disabled purchase. Screenshot evidence is in docs and the local art/build/prod folder. Recorded 14.4 seconds of public navigation and token rotation in art/build/SkillSwap-tour.webm.

No outstanding deployment blocker. The build is static. Simultaneous tabs, accounts, external messaging and device sync are outside this demo. Hardware performance on physical phones was not tested. The demo can be aged or reset, so use a private window for a clean evaluation. No form was submitted. A separate private note is excluded from this repository.

### Rebuild on this Mac

Run from the repository root. The native source is generated at art/build/atlas.blend. The uncompressed meshes and preview PNGs are in that same ignored directory. Do not copy art/build into public. Source scripts and compressed exports are committed.

```sh
bun install --frozen-lockfile
/Applications/Blender.app/Contents/MacOS/Blender -b -t 6 --python-exit-code 1 -P art/atlas.py
sh art/pack.sh
/Applications/Blender.app/Contents/MacOS/Blender -b -t 5 --python-exit-code 1 -P art/collections.py
for n in code design music languages study time photo growth; do
  /opt/homebrew/bin/cwebp -quiet -q 85 "art/build/$n.png" -o "public/atlas/$n.webp"
done
bun run dev --port 5174
```

In a second terminal run the following.

```sh
node art/posters.mjs
bun run test && bun run typecheck && bun run lint && bun run build
bunx playwright-core install ffmpeg
node qa/record.mjs https://mohdumair015.github.io/skillswap-studio/
```

Chrome is installed at /Applications/Google Chrome.app. CI uses the checked-in GLBs and WebPs without Blender, glTF Transform or cwebp. Read README for the preview and smoke commands. On future changes regenerate the affected assets, rerun the browser modes, push without rewriting history and check the newest Pages run. See DEMO.md and REFLECTION.md for presentation notes.
