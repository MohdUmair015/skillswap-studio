# Demonstrating SkillSwap

Open the public link in a fresh private window. Use the avatar at the upper right to switch fictional members. **Reset demo data** erases edits in this browser after confirmation and rebuilds the dates. Use it only when you want a fresh demonstration. Keep the system clock unchanged.

## A three-minute walkthrough

1. **0:00–0:40 · Discovery.** Start as Noah Williams with 10 credits. Select Explore Skills. Search for Leo, choose Music and Beginner, then clear the filters. Search for Python Fundamentals. Open a future time, preview the balance of 7 and confirm. Point out the unique booking ID.
2. **0:40–1:10 · Exchange.** Open Wallet and drag the token. The booking has a signed −3 row. Open How credits balance to show the reservation. Export the ledger. Refresh and show that Noah still has 7.
3. **1:10–1:40 · Journey.** Open My Sessions. Inspect Calendar and return to Timeline. Cancel the Python lesson more than two hours ahead. The full 3 returns and that slot reopens. Switch to Zoya Rahman. Cancel Video Editing Rhythm, seeded one hour ahead. One credit returns and two enter the reserve.
4. **1:40–2:20 · Atelier.** Still as Zoya, open Mentor Desk and click Bookings. Complete the already-started Figma Essentials lesson. Zoya earns 2 exactly once. Switch to Arjun Mehta, open My Sessions → Completed and give Figma a rating. Return to the marketplace to show the average.
5. **2:20–3:00 · Publishing.** Open Mentor Desk → Create a skill offer. Give it a title and remove the only time. Publish to show the validation error. Add two future slots and publish. Find the new offer, explain the ownership block, switch member and refresh.

## Invalid actions and edge cases

Start each independent scenario from the seed when earlier actions have changed it.

| Test | How to reproduce |
| --- | --- |
| Fully booked | Digital Illustration shows no open slots. Check dates explains why booking is disabled. |
| Occupied slot | Python Fundamentals has Maya in tomorrow’s 10 am slot. Select that date to see the occupied time. |
| Own offer | Maya Chen → Excel Productivity Sprint → Your offer. |
| Three active | Maya → choose an open time for Spoken Japanese and try to confirm. |
| Overlap | Leo Martins has Digital Illustration tomorrow at 11 am. Try Java Programming tomorrow at 11 am. |
| Insufficient | Sofia Rossi has 0. Try Data Structures, Clearly. For the exact 4-to-5 case use Noah, book Python on day 3 and UI/UX Design Critique on day 1, then try Data Structures on day 2. |
| Too early | Leo’s incoming Python session for Maya cannot be completed yet. |
| Already rated | Maya → Completed → Photography Essentials shows the existing review. UI/UX Design Critique is available for a first rating. |
| Completed or cancelled | Completed sessions have no cancel action. Cancelled mentor rows cannot be completed. |
| Past time | Arjun’s Figma booking began an hour before reset. A past time is rejected when publishing or confirming. |
| Exact boundaries | Run bun run test. Pure-function cases use explicit timestamps at 300, 120, 119 and 60 minutes, including a zero-credit refund. Browser flows use real time. |

The wallet starts at 10 and sums the member’s signed ledger. Booking reserves credits, completion releases them to the mentor, and cancellation splits them between the learner and the system reserve. The reserve is an explicit interpretation for forfeited credits. Favourites, ratings, transactions and bookings belong to their respective members. Local browser storage is shared across these demo profiles.
