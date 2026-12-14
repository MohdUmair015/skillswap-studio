# Development reflection

I used ChatGPT to analyse the brief, organize the examination checkpoints and develop a more precise visual prompt. I tried Antigravity early, then used Lovable for the React foundation, shared state and initial tests. I rejected the first visual treatments and selected the Unseen Studio reference for its sense of space, light and scale.

Codex retained the booking rules, moved the app to a static Vite build and set up GitHub Pages. It scripted the original geometry in Blender, rendered previews and integrated the exported models in Three.js. Comparing actual browser frames showed why a loaded canvas alone cannot prove visible geometry. The old sculpture did render in testing, but its ready flag fired before the entrance animation had revealed it. The new version uses real scene posters while loading and exposes a still view if rendering fails.

One important lesson was that wallet totals alone cannot explain every credit. A booking reserves credits until completion, and a late cancellation leaves a non-refundable remainder. The app tracks that remainder as a system reserve and tests it alongside wallet balances and active bookings. Checking the seed data also exposed bookings that pointed to slots with different times.

AI helped generate code and explore designs. I chose the direction, defined the credit interpretation and decided which work to keep. Blender provided editable geometry, Three.js provided movement, and automated tests and browser checks helped verify the result. The demo remains local to one browser.
