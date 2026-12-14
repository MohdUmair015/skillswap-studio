export const CATEGORIES = [
  "Programming",
  "Design",
  "Music",
  "Languages",
  "Academics",
  "Productivity",
  "Photography",
  "Personal Growth",
] as const;

export type Category = (typeof CATEGORIES)[number];
export type Level = "Beginner" | "Intermediate" | "Advanced";
export type Duration = 30 | 60;
export type SessionStatus = "Booked" | "Completed" | "Cancelled";
export type LedgerType = "Booking" | "Refund" | "Earning";
export type Theme = "light" | "dark";

export interface Member {
  id: string;
  name: string;
  initials: string;
  role: string;
  color: string;
  interests: Category[];
}

export interface TimeSlot {
  id: string;
  offerId: string;
  start: string;
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  title: string;
  category: Category;
  level: Level;
  duration: Duration;
  cost: number;
  description: string;
  createdAt: string;
  slots: TimeSlot[];
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  start: string;
  duration: Duration;
  cost: number;
  status: SessionStatus;
  createdAt: string;
  cancelledAt?: string;
  completedAt?: string;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  bookingId: string;
  offerId: string;
  type: LedgerType;
  amount: number;
  createdAt: string;
}

export interface Rating {
  id: string;
  bookingId: string;
  offerId: string;
  learnerId: string;
  value: number;
  createdAt: string;
}

export interface AppState {
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerEntry[];
  ratings: Rating[];
  favourites: Record<string, string[]>;
  currentMemberId: string;
  theme: Theme;
  introDismissed: boolean;
}

export interface OfferInput {
  title: string;
  category: Category;
  level: Level;
  duration: Duration;
  cost: number;
  description: string;
  slots: string[];
}

export type ActionResult<T = undefined> =
  | { ok: true; value: T }
  | { ok: false; message: string };
