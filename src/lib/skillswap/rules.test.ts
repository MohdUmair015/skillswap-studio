import { describe, expect, it } from "vitest";
import { createSeedState } from "./data";
import {
  activeBookingsForMember,
  availableSlots,
  bookSession,
  cancelSession,
  completeSession,
  createOffer,
  getBalance,
  getOfferRating,
  getRefund,
  isSlotOccupied,
  rateSession,
} from "./rules";
import type { OfferInput } from "./types";

const NOW = new Date("2026-12-14T08:00:00Z");
const future = (hours = 24) => new Date(NOW.getTime() + hours * 3_600_000).toISOString();

function validInput(): OfferInput {
  return {
    title: "Testable TypeScript",
    category: "Programming",
    level: "Beginner",
    duration: 60,
    cost: 3,
    description: "A practical session",
    slots: [future(24)],
  };
}

describe("SkillSwap credit and booking rules", () => {
  it("starts a member with no transactions at exactly 10 credits", () => {
    const state = createSeedState(NOW);
    expect(getBalance(state, "noah")).toBe(10);
    expect(state.ledger.filter((entry) => entry.memberId === "noah")).toHaveLength(0);
  });

  it("reconciles every seeded member balance with the signed ledger", () => {
    const state = createSeedState(NOW);
    for (const member of state.members) {
      const expected =
        10 +
        state.ledger
          .filter((entry) => entry.memberId === member.id)
          .reduce((sum, entry) => sum + entry.amount, 0);
      expect(getBalance(state, member.id)).toBe(expected);
      expect(getBalance(state, member.id)).toBeGreaterThanOrEqual(0);
    }
    expect(getBalance(state, "maya")).toBe(4);
    expect(getBalance(state, "sofia")).toBe(0);
  });

  it("deducts a 3-credit booking immediately and occupies its slot", () => {
    const state = createSeedState(NOW);
    const result = bookSession(state, "noah", "offer-python", "slot-python-2", NOW);
    expect(result.booking.status).toBe("Booked");
    expect(getBalance(result.state, "noah")).toBe(7);
    expect(result.state.ledger.at(-1)).toMatchObject({
      memberId: "noah",
      amount: -3,
      type: "Booking",
      bookingId: result.booking.id,
    });
    expect(isSlotOccupied(result.state, "slot-python-2")).toBe(true);
    expect(() => bookSession(result.state, "hana", "offer-python", "slot-python-2", NOW)).toThrow(
      /booked this slot/i,
    );
  });

  it("rejects a fourth active booking", () => {
    const state = createSeedState(NOW);
    expect(activeBookingsForMember(state, "maya")).toHaveLength(3);
    expect(() => bookSession(state, "maya", "offer-japanese", "slot-japanese-2", NOW)).toThrow(
      /three active bookings/i,
    );
  });

  it("rejects an expensive session when the member has insufficient credits", () => {
    const state = createSeedState(NOW);
    expect(getBalance(state, "sofia")).toBe(0);
    expect(() => bookSession(state, "sofia", "offer-data", "slot-data-2", NOW)).toThrow(
      /only have 0/i,
    );
  });

  it("rejects self-booking and past slots with specific explanations", () => {
    const state = createSeedState(NOW);
    expect(() => bookSession(state, "maya", "offer-excel", "slot-excel-2", NOW)).toThrow(
      /own offer/i,
    );
    const pastState = {
      ...state,
      offers: state.offers.map((offer) =>
        offer.id === "offer-japanese"
          ? {
              ...offer,
              slots: offer.slots.map((slot, index) =>
                index === 1 ? { ...slot, start: "2026-12-13T08:00:00Z" } : slot,
              ),
            }
          : offer,
      ),
    };
    expect(() => bookSession(pastState, "noah", "offer-japanese", "slot-japanese-2", NOW)).toThrow(
      /already passed/i,
    );
  });

  it("rejects an overlapping learner session", () => {
    const state = createSeedState(NOW);
    const first = bookSession(state, "noah", "offer-python", "slot-python-2", NOW);
    const start = first.booking.start;
    const overlapping = {
      ...first.state,
      offers: first.state.offers.map((offer) =>
        offer.id === "offer-japanese"
          ? {
              ...offer,
              slots: offer.slots.map((slot, index) => (index === 1 ? { ...slot, start } : slot)),
            }
          : offer,
      ),
    };
    expect(() =>
      bookSession(overlapping, "noah", "offer-japanese", "slot-japanese-2", NOW),
    ).toThrow(/overlaps/i);
  });

  it("returns 3 credits five hours before a 3-credit session", () => {
    expect(getRefund(3, future(5), NOW)).toEqual({ refund: 3, forfeited: 0, percentage: 100 });
  });

  it("returns 1 credit one hour before a 3-credit session", () => {
    expect(getRefund(3, future(1), NOW)).toEqual({ refund: 1, forfeited: 2, percentage: 50 });
  });

  it("returns 0 credits one hour before a 1-credit session", () => {
    expect(getRefund(1, future(1), NOW)).toEqual({ refund: 0, forfeited: 1, percentage: 50 });
  });

  it("cancels once, refunds once and frees the occupied slot", () => {
    const state = createSeedState(NOW);
    const booked = bookSession(state, "noah", "offer-python", "slot-python-2", NOW);
    const cancelled = cancelSession(booked.state, booked.booking.id, "noah", NOW);
    expect(cancelled.refund).toBe(3);
    expect(getBalance(cancelled.state, "noah")).toBe(10);
    expect(isSlotOccupied(cancelled.state, "slot-python-2")).toBe(false);
    expect(() => cancelSession(cancelled.state, booked.booking.id, "noah", NOW)).toThrow(
      /active booked session/i,
    );
  });

  it("allows only the relevant mentor to complete after the actual start", () => {
    const state = createSeedState(NOW);
    const booking = state.bookings.find(
      (item) => item.offerId === "offer-figma" && item.status === "Booked",
    );
    expect(booking).toBeDefined();
    if (!booking) return;
    expect(() => completeSession(state, booking.id, "maya", NOW)).toThrow(/only the mentor/i);
    const early = {
      ...state,
      bookings: state.bookings.map((item) =>
        item.id === booking.id ? { ...item, start: future(1) } : item,
      ),
    };
    expect(() => completeSession(early, booking.id, "zoya", NOW)).toThrow(
      /before its scheduled start/i,
    );
    const result = completeSession(state, booking.id, "zoya", NOW);
    expect(result.earned).toBe(2);
    expect(getBalance(result.state, "zoya")).toBe(getBalance(state, "zoya") + 2);
    expect(() => completeSession(result.state, booking.id, "zoya", NOW)).toThrow(
      /cannot be completed again/i,
    );
  });

  it("accepts one integer 1–5 rating for a completed session and updates the offer average", () => {
    const state = createSeedState(NOW);
    const booking = state.bookings.find(
      (item) =>
        item.offerId === "offer-uiux" && item.learnerId === "maya" && item.status === "Completed",
    );
    expect(booking).toBeDefined();
    if (!booking) return;
    expect(() => rateSession(state, booking.id, "maya", 2.5, NOW)).toThrow(/whole-number/i);
    const rated = rateSession(state, booking.id, "maya", 4, NOW);
    expect(getOfferRating(rated.state, "offer-uiux")).toEqual({ average: 4, count: 1 });
    expect(() => rateSession(rated.state, booking.id, "maya", 5, NOW)).toThrow(/already rated/i);
  });

  it("validates offer cost, required slots and the seven-day window", () => {
    const state = createSeedState(NOW);
    expect(() => createOffer(state, "noah", { ...validInput(), cost: 6 }, NOW)).toThrow(
      /between one and five/i,
    );
    expect(() => createOffer(state, "noah", { ...validInput(), slots: [] }, NOW)).toThrow(
      /at least one/i,
    );
    expect(() =>
      createOffer(state, "noah", { ...validInput(), slots: [future(8 * 24)] }, NOW),
    ).toThrow(/next seven days/i);
    const result = createOffer(state, "noah", validInput(), NOW);
    expect(result.offer.slots).toHaveLength(1);
    expect(availableSlots(result.state, result.offer, NOW)).toHaveLength(1);
  });
});
