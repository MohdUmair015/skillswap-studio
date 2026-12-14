# SkillSwap handoff

## Baseline · 03822bb
Read the exam PDF and inspected the approved JPG locally in Downloads. Bun 1.4.5, Node 24, Chrome and /Applications/Blender.app/Contents/MacOS/Blender 5.3.1 available. Local scratch files in /tmp/atlas. Frozen install, 15 tests and Nitro build passed. Chrome showed the old procedural sculpture at 759×610 in a 1440px viewport. No GLB requests in that scene. Clock deprecation warning. The first useFrame calls ready even at near-zero scale. Offscreen and reduced motion use demand frames. Suspense is blank, the error fallback is silent. The reported missing scene did not reproduce locally.
Next replace server build with Vite SPA and hash router. Then build the Blender waterfront per DESIGN.md and replace the hero, reconcile seed slot IDs and dates, test all views, publish and verify. Pages currently serves raw main. Preserve AGENTS.md and published history.

## Static deployment
Vite generates the route tree and splits routes. Hash history, subpath-aware HTML and CI in .github/workflows/pages.yml replace Nitro. Local build, typecheck and 15 tests passed. Preview at http://localhost:4174/skillswap-studio/. Verify deployment before claiming it live. Creative work follows.
