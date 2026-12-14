import { act, renderHook, cleanup } from "@testing-library/react";
import { it, expect, afterEach } from "vitest";
import { createSeedState } from "./data";
import {
  getBalance,
  bookSession,
  completeSession,
  createOffer,
  cancelSession,
  rateSession,
  creditTotals,
  availableSlots,
  getOfferRating,
} from "./rules";
import { useSkillSwap, SkillSwapProvider } from "./store";
import type { AppState, OfferInput } from "./types";
const now = new Date("2026-12-14T09:42:00Z");
const at = (minutes: number) => new Date(+now + minutes * 60000);
const seed = () => createSeedState(now);
function check(s: AppState) {
  const totals = creditTotals(s);
  expect(totals.total).toBe(totals.issued);
  for (const m of s.members) {
    let running = 10;
    for (const e of s.ledger.filter((t) => t.memberId === m.id)) {
      running += e.amount;
      expect(running).toBeGreaterThanOrEqual(0);
      expect(s.bookings.find((b) => b.id === e.bookingId)?.offerId).toBe(e.offerId);
    }
    expect(getBalance(s, m.id)).toBe(running);
  }
}
const input: OfferInput = {
  title: "Intro to music",
  duration: 30,
  cost: 3,
  category: "Music",
  level: "Beginner",
  description: "",
  slots: [at(120).toISOString()],
};
it("links all seed times and preserves each positive or zero historical balance", () => {
  const s = seed();
  check(s);
  expect(s.offers).toHaveLength(20);
  for (const b of s.bookings) {
    const o = s.offers.find((o) => o.id === b.offerId)!;
    expect(o.slots.find((slot) => slot.id === b.slotId)?.start).toBe(b.start);
    expect(b.createdAt < b.start).toBe(true);
    expect(b.learnerId).not.toBe(b.mentorId);
    if (b.completedAt)
      expect(b.completedAt >= b.start && b.completedAt < now.toISOString()).toBe(true);
  }
  expect(
    availableSlots(
      s,
      s.offers.find((o) => o.id === "offer-illustration")!,
      now,
    ),
  ).toHaveLength(0);
  expect(() => bookSession(s, "leo", "offer-java", "slot-java-1", now)).toThrow(/overlaps/);
});
it.each([
  [300, 3, 3],
  [120, 3, 3],
  [119, 3, 1],
  [60, 3, 1],
  [60, 1, 0],
])(
  "reconciles cancellation %i minutes before a %i-credit start with refund %i",
  (minutes, cost, refund) => {
    const created = createOffer(
      seed(),
      "leo",
      { ...input, cost, slots: [at(minutes!).toISOString()] },
      now,
    );
    const { booking, state } = bookSession(
      created.state,
      "noah",
      created.offer.id,
      created.offer.slots[0]!.id,
      now,
    );
    check(state);
    expect(creditTotals(state).reserved).toBe(creditTotals(created.state).reserved + cost!);
    expect(getBalance(state, "leo")).toBe(getBalance(created.state, "leo"));
    const cancelled = cancelSession(state, booking.id, "noah", now);
    check(cancelled.state);
    expect(cancelled.state.ledger.at(-1)).toMatchObject({
      amount: refund,
      type: "Refund",
      bookingId: booking.id,
    });
    expect(creditTotals(cancelled.state).forfeited).toBe(cost! - refund!);
    expect(availableSlots(cancelled.state, created.offer, now)).toHaveLength(1);
    expect(() => completeSession(cancelled.state, booking.id, "leo", at(minutes! + 1))).toThrow(
      /cancelled/i,
    );
  },
);
it("accepts adjacent sessions, blocks partial overlaps, rejects five with four left", () => {
  const created = createOffer(
    seed(),
    "leo",
    { ...input, slots: [120, 145, 150].map((t) => at(t).toISOString()) },
    now,
  );
  const a = bookSession(created.state, "noah", created.offer.id, created.offer.slots[0]!.id, now);
  expect(() =>
    bookSession(a.state, "noah", created.offer.id, created.offer.slots[1]!.id, at(1)),
  ).toThrow(/overlaps/);
  const b = bookSession(a.state, "noah", created.offer.id, created.offer.slots[2]!.id, at(1));
  expect(getBalance(b.state, "noah")).toBe(4);
  expect(() => bookSession(b.state, "noah", "offer-data", "slot-data-2", at(2))).toThrow(
    /only have 4/,
  );
  check(b.state);
});
it("rejects premature ratings and cancellation after completion, preserves the mentor earning", () => {
  const s = seed();
  const id = s.bookings.find((b) => b.offerId === "offer-figma")!.id;
  expect(() => rateSession(s, id, "arjun", 3, now)).toThrow(/completed/);
  const done = completeSession(s, id, "zoya", now);
  expect(done.state.ledger.at(-1)).toMatchObject({ type: "Earning", memberId: "zoya", amount: 2 });
  expect(() => cancelSession(done.state, id, "arjun", now)).toThrow(/active booked/);
  for (const n of [0, 1.5, 6, NaN])
    expect(() => rateSession(done.state, id, "arjun", n, now)).toThrow(/whole-number/);
  const rated = rateSession(done.state, id, "arjun", 4, now);
  expect(getOfferRating(rated.state, "offer-figma").average).toBe(4);
  check(rated.state);
});
it.each([
  { title: " " },
  { category: "Art" },
  { level: "Expert" },
  { duration: 45 },
  { cost: 1.1 },
  { cost: 0 },
  { slots: ["", ...input.slots] },
  { slots: ["oops"] },
  { slots: [...input.slots, ...input.slots] },
])("rejects invalid offer %j", (invalid) => {
  expect(() => createOffer(seed(), "leo", { ...input, ...invalid } as OfferInput, now)).toThrow();
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});
it("serializes rapid commands, restores state after remount and resets", () => {
  const hook = () => renderHook(() => useSkillSwap(), { wrapper: SkillSwapProvider });
  let h = hook();
  act(() => {
    const api = h.result.current;
    expect(api.book("offer-python", "slot-python-2").ok).toBe(true);
    expect(api.book("offer-python", "slot-python-2").ok).toBe(false);
    api.toggleFavourite("offer-python");
    api.setMember("zoya");
    expect(api.complete("SK-DEMO-009").ok).toBe(true);
    expect(api.complete("SK-DEMO-009").ok).toBe(false);
    api.setMember("noah");
  });
  const saved = h.result.current.state;
  h.unmount();
  h = hook();
  expect(h.result.current.state).toEqual(saved);
  expect(h.result.current.balance).toBe(7);
  check(saved);
  act(() => h.result.current.resetDemo());
  expect(h.result.current.balance).toBe(10);
  expect(h.result.current.state.favourites["noah"]).toEqual([]);
});
