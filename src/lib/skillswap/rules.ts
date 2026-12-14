import { CATEGORIES } from "./types";
import type { AppState, Booking, LedgerEntry, OfferInput, Rating, SkillOffer } from "./types";

export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export class SkillSwapRuleError extends Error {}

export function getBalance(state: AppState, memberId: string): number {
  return (
    STARTING_CREDITS +
    state.ledger
      .filter((entry) => entry.memberId === memberId)
      .reduce((sum, entry) => sum + entry.amount, 0)
  );
}

export function getMember(state: AppState, memberId: string) {
  return state.members.find((member) => member.id === memberId);
}

export function getOffer(state: AppState, offerId: string) {
  return state.offers.find((offer) => offer.id === offerId);
}

export function getOfferRating(
  state: AppState,
  offerId: string,
): { average: number | null; count: number } {
  const values = state.ratings
    .filter((rating) => rating.offerId === offerId)
    .map((rating) => rating.value);
  if (!values.length) return { average: null, count: 0 };
  return {
    average: values.reduce((sum, value) => sum + value, 0) / values.length,
    count: values.length,
  };
}

export function isSlotOccupied(state: AppState, slotId: string, ignoreBookingId?: string): boolean {
  return state.bookings.some(
    (booking) =>
      booking.slotId === slotId && booking.status === "Booked" && booking.id !== ignoreBookingId,
  );
}

export function availableSlots(state: AppState, offer: SkillOffer, now = new Date()) {
  return offer.slots.filter(
    (slot) => new Date(slot.start).getTime() > now.getTime() && !isSlotOccupied(state, slot.id),
  );
}

export function isFullyBooked(state: AppState, offer: SkillOffer, now = new Date()): boolean {
  return availableSlots(state, offer, now).length === 0;
}

export function getRefund(
  cost: number,
  start: string,
  now = new Date(),
): { refund: number; forfeited: number; percentage: number } {
  const full = new Date(start).getTime() - now.getTime() >= 2 * HOUR;
  const refund = full ? cost : Math.floor(cost / 2);
  return { refund, forfeited: cost - refund, percentage: full ? 100 : 50 };
}

function makeBookingId(now: Date): string {
  return `SK-${now.getTime().toString(36).toUpperCase()}`;
}

export function bookSession(
  state: AppState,
  learnerId: string,
  offerId: string,
  slotId: string,
  now = new Date(),
): { state: AppState; booking: Booking } {
  if (!getMember(state, learnerId)) throw new SkillSwapRuleError("Choose a valid learner.");
  const offer = getOffer(state, offerId);
  const slot = offer?.slots.find((item) => item.id === slotId);
  if (!offer || !slot)
    throw new SkillSwapRuleError("That session slot could not be found. Please choose another.");
  if (offer.mentorId === learnerId)
    throw new SkillSwapRuleError("This is your own offer. Choose another skill to keep learning.");
  if (!(Date.parse(slot.start) > now.getTime()))
    throw new SkillSwapRuleError("This time has already passed. Please choose a future slot.");
  if (isSlotOccupied(state, slotId))
    throw new SkillSwapRuleError(
      "Someone just booked this slot. Please choose another available time.",
    );
  const learnerActive = state.bookings.filter(
    (booking) => booking.learnerId === learnerId && booking.status === "Booked",
  );
  if (learnerActive.length >= MAX_ACTIVE_BOOKINGS)
    throw new SkillSwapRuleError(
      "You already have three active bookings. Complete or cancel one before booking again.",
    );
  const startMs = new Date(slot.start).getTime();
  const endMs = startMs + offer.duration * 60 * 1000;
  const overlaps = learnerActive.some((booking) => {
    const existingStart = new Date(booking.start).getTime();
    const existingEnd = existingStart + booking.duration * 60 * 1000;
    return startMs < existingEnd && endMs > existingStart;
  });
  if (overlaps)
    throw new SkillSwapRuleError(
      "This session overlaps one of your active bookings. Choose a different time.",
    );
  const balance = getBalance(state, learnerId);
  if (balance < offer.cost)
    throw new SkillSwapRuleError(
      `You need ${offer.cost} credits but only have ${balance}. Teach a session to earn more.`,
    );

  const id = makeBookingId(now);
  if (state.bookings.some((booking) => booking.id === id))
    throw new SkillSwapRuleError("Please try booking again in a moment.");
  const booking: Booking = {
    id,
    offerId,
    slotId,
    learnerId,
    mentorId: offer.mentorId,
    start: slot.start,
    duration: offer.duration,
    cost: offer.cost,
    status: "Booked",
    createdAt: now.toISOString(),
  };
  const entry: LedgerEntry = {
    id: `TX-${id}-B`,
    memberId: learnerId,
    bookingId: id,
    offerId,
    type: "Booking",
    amount: -offer.cost,
    createdAt: now.toISOString(),
  };
  return {
    state: { ...state, bookings: [...state.bookings, booking], ledger: [...state.ledger, entry] },
    booking,
  };
}

export function cancelSession(
  state: AppState,
  bookingId: string,
  learnerId: string,
  now = new Date(),
): { state: AppState; refund: number } {
  const booking = state.bookings.find((item) => item.id === bookingId);
  if (!booking || booking.learnerId !== learnerId)
    throw new SkillSwapRuleError("Only the learner who made this booking can cancel it.");
  if (booking.status !== "Booked")
    throw new SkillSwapRuleError("Only an active booked session can be cancelled.");
  if (state.ledger.some((entry) => entry.bookingId === bookingId && entry.type === "Refund"))
    throw new SkillSwapRuleError("This session has already been refunded.");
  const { refund } = getRefund(booking.cost, booking.start, now);
  const updated: Booking = { ...booking, status: "Cancelled", cancelledAt: now.toISOString() };
  const entry: LedgerEntry = {
    id: `TX-${bookingId}-R`,
    memberId: learnerId,
    bookingId,
    offerId: booking.offerId,
    type: "Refund",
    amount: refund,
    createdAt: now.toISOString(),
  };
  return {
    state: {
      ...state,
      bookings: state.bookings.map((item) => (item.id === bookingId ? updated : item)),
      ledger: [...state.ledger, entry],
    },
    refund,
  };
}

export function completeSession(
  state: AppState,
  bookingId: string,
  mentorId: string,
  now = new Date(),
): { state: AppState; earned: number } {
  const booking = state.bookings.find((item) => item.id === bookingId);
  if (!booking || booking.mentorId !== mentorId)
    throw new SkillSwapRuleError("Only the mentor for this session can mark it complete.");
  if (booking.status !== "Booked")
    throw new SkillSwapRuleError("Cancelled or completed sessions cannot be completed again.");
  if (new Date(booking.start).getTime() > now.getTime())
    throw new SkillSwapRuleError(
      "This session cannot be completed before its scheduled start time.",
    );
  if (state.ledger.some((entry) => entry.bookingId === bookingId && entry.type === "Earning"))
    throw new SkillSwapRuleError("Credits for this session have already been awarded.");
  const updated: Booking = { ...booking, status: "Completed", completedAt: now.toISOString() };
  const entry: LedgerEntry = {
    id: `TX-${bookingId}-E`,
    memberId: mentorId,
    bookingId,
    offerId: booking.offerId,
    type: "Earning",
    amount: booking.cost,
    createdAt: now.toISOString(),
  };
  return {
    state: {
      ...state,
      bookings: state.bookings.map((item) => (item.id === bookingId ? updated : item)),
      ledger: [...state.ledger, entry],
    },
    earned: booking.cost,
  };
}

export function rateSession(
  state: AppState,
  bookingId: string,
  learnerId: string,
  value: number,
  now = new Date(),
): { state: AppState; rating: Rating } {
  const booking = state.bookings.find((item) => item.id === bookingId);
  if (!booking || booking.learnerId !== learnerId)
    throw new SkillSwapRuleError("Only the learner can rate this session.");
  if (booking.status !== "Completed")
    throw new SkillSwapRuleError("A session can only be rated after it is completed.");
  if (!Number.isInteger(value) || value < 1 || value > 5)
    throw new SkillSwapRuleError("Choose a whole-number rating from one to five stars.");
  if (state.ratings.some((rating) => rating.bookingId === bookingId))
    throw new SkillSwapRuleError("You have already rated this session.");
  const rating: Rating = {
    id: `RT-${bookingId}`,
    bookingId,
    offerId: booking.offerId,
    learnerId,
    value,
    createdAt: now.toISOString(),
  };
  return { state: { ...state, ratings: [...state.ratings, rating] }, rating };
}

export function createOffer(
  state: AppState,
  mentorId: string,
  input: OfferInput,
  now = new Date(),
): { state: AppState; offer: SkillOffer } {
  if (!getMember(state, mentorId)) throw new SkillSwapRuleError("Choose a valid mentor.");
  const title = input.title.trim();
  if (title.length < 3)
    throw new SkillSwapRuleError("Give your skill a clear title of at least three characters.");
  if (!CATEGORIES.includes(input.category))
    throw new SkillSwapRuleError("Choose a valid skill category.");
  if (!["Beginner", "Intermediate", "Advanced"].includes(input.level))
    throw new SkillSwapRuleError("Choose a valid difficulty level.");
  if (![30, 60].includes(input.duration))
    throw new SkillSwapRuleError("Sessions must be either 30 or 60 minutes.");
  if (!Number.isInteger(input.cost) || input.cost < 1 || input.cost > 5)
    throw new SkillSwapRuleError("Credit cost must be a whole number between one and five.");
  const validSlots = input.slots.map((start) => ({ start, time: new Date(start).getTime() }));
  if (!validSlots.length) throw new SkillSwapRuleError("Add at least one future time slot.");
  if (
    validSlots.some(
      (slot) =>
        !Number.isFinite(slot.time) ||
        slot.time <= now.getTime() ||
        slot.time > now.getTime() + 7 * DAY,
    )
  ) {
    throw new SkillSwapRuleError(
      "Every slot must be in the future and within the next seven days.",
    );
  }
  if (new Set(validSlots.map((slot) => slot.time)).size !== validSlots.length)
    throw new SkillSwapRuleError("Each time slot must be different.");
  const id = `offer-${now.getTime().toString(36)}`;
  if (getOffer(state, id)) throw new SkillSwapRuleError("This offer was just submitted.");
  const offer: SkillOffer = {
    id,
    mentorId,
    title,
    category: input.category,
    level: input.level,
    duration: input.duration,
    cost: input.cost,
    description:
      input.description.trim() ||
      "A friendly peer-led SkillSwap session, shaped around your learning goals.",
    createdAt: now.toISOString(),
    slots: validSlots
      .sort((a, b) => a.time - b.time)
      .map((slot, index) => ({
        id: `slot-${id}-${index + 1}`,
        offerId: id,
        start: new Date(slot.time).toISOString(),
      })),
  };
  return { state: { ...state, offers: [offer, ...state.offers] }, offer };
}

export function activeBookingsForMember(state: AppState, memberId: string) {
  return state.bookings.filter(
    (booking) => booking.learnerId === memberId && booking.status === "Booked",
  );
}

// Credits outside wallets are derived from immutable booking amounts and actual refunds.
export function creditTotals(state: AppState) {
  const wallets = state.members.reduce((sum, m) => sum + getBalance(state, m.id), 0);
  const reserved = state.bookings.reduce(
    (sum, b) => (b.status === "Booked" ? sum + b.cost : sum),
    0,
  );
  const refunds = new Map(
    state.ledger.filter((e) => e.type === "Refund").map((e) => [e.bookingId, e.amount]),
  );
  const forfeited = state.bookings.reduce(
    (sum, b) => (b.status === "Cancelled" ? sum + b.cost - (refunds.get(b.id) ?? 0) : sum),
    0,
  );
  return {
    wallets,
    reserved,
    forfeited,
    total: wallets + reserved + forfeited,
    issued: state.members.length * STARTING_CREDITS,
  };
}
