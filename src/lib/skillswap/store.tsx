import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useRef,
  type ReactNode,
} from "react";
import { createSeedState } from "./data";
import {
  bookSession,
  cancelSession,
  completeSession,
  createOffer,
  getBalance,
  rateSession,
} from "./rules";
import type {
  ActionResult,
  AppState,
  Booking,
  OfferInput,
  Rating,
  SkillOffer,
  Theme,
} from "./types";

const STORAGE_KEY = "skillswap-state-v1";

interface SkillSwapContextValue {
  state: AppState;
  balance: number;
  setMember: (memberId: string) => void;
  setTheme: (theme: Theme) => void;
  toggleFavourite: (offerId: string) => void;
  dismissIntro: () => void;
  book: (offerId: string, slotId: string) => ActionResult<Booking>;
  cancel: (bookingId: string) => ActionResult<number>;
  complete: (bookingId: string) => ActionResult<number>;
  rate: (bookingId: string, value: number) => ActionResult<Rating>;
  addOffer: (input: OfferInput) => ActionResult<SkillOffer>;
  resetDemo: () => void;
}

const SkillSwapContext = createContext<SkillSwapContextValue | null>(null);

function loadInitialState(): AppState {
  if (typeof window === "undefined") return createSeedState();
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as AppState;
      if (
        parsed.members?.some((m) => m.id === parsed.currentMemberId) &&
        parsed.offers?.length &&
        parsed.favourites &&
        [parsed.ratings, parsed.bookings, parsed.ledger].every(Array.isArray)
      ) {
        // Repair mismatched time overrides in demos saved by the original release.
        for (const booking of parsed.bookings) {
          const offer = parsed.offers.find((o) => o.id === booking.offerId);
          if (
            offer &&
            booking.id.startsWith("SK-DEMO-") &&
            !offer.slots.some((s) => s.id === booking.slotId && s.start === booking.start)
          ) {
            booking.slotId = "slot-" + booking.id;
            offer.slots.push({ id: booking.slotId, offerId: offer.id, start: booking.start });
          }
        }
        return parsed;
      }
    }
  } catch {
    // A malformed local demo should never prevent the marketplace from opening.
  }
  return createSeedState();
}

function failure(error: unknown): { ok: false; message: string } {
  return {
    ok: false,
    message: error instanceof Error ? error.message : "Something went wrong. Please try again.",
  };
}

export function SkillSwapProvider({ children }: { children: ReactNode }) {
  const [state, renderState] = useState<AppState>(loadInitialState);

  // Serialize commands in the same event loop, even before React commits its next render.
  const latest = useRef(state);
  const [storageError, setStorageError] = useState(false);
  function setState(next: AppState | ((current: AppState) => AppState)) {
    latest.current = typeof next === "function" ? next(latest.current) : next;
    renderState(latest.current);
  }
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
    document.documentElement.classList.toggle("dark", state.theme === "dark");
    document.documentElement.style.colorScheme = state.theme;
  }, [state]);

  const value = useMemo<SkillSwapContextValue>(
    () => ({
      state,
      balance: getBalance(state, state.currentMemberId),
      setMember: (memberId) =>
        setState((current) =>
          current.members.some((member) => member.id === memberId)
            ? { ...current, currentMemberId: memberId }
            : current,
        ),
      setTheme: (theme) => setState((current) => ({ ...current, theme })),
      toggleFavourite: (offerId) =>
        setState((current) => {
          const existing = current.favourites[current.currentMemberId] ?? [];
          const favourites = existing.includes(offerId)
            ? existing.filter((id) => id !== offerId)
            : [...existing, offerId];
          return {
            ...current,
            favourites: { ...current.favourites, [current.currentMemberId]: favourites },
          };
        }),
      dismissIntro: () => setState((current) => ({ ...current, introDismissed: true })),
      book: (offerId, slotId) => {
        try {
          const result = bookSession(
            latest.current,
            latest.current.currentMemberId,
            offerId,
            slotId,
          );
          setState(result.state);
          return { ok: true, value: result.booking };
        } catch (error) {
          return failure(error);
        }
      },
      cancel: (bookingId) => {
        try {
          const result = cancelSession(latest.current, bookingId, latest.current.currentMemberId);
          setState(result.state);
          return { ok: true, value: result.refund };
        } catch (error) {
          return failure(error);
        }
      },
      complete: (bookingId) => {
        try {
          const result = completeSession(latest.current, bookingId, latest.current.currentMemberId);
          setState(result.state);
          return { ok: true, value: result.earned };
        } catch (error) {
          return failure(error);
        }
      },
      rate: (bookingId, ratingValue) => {
        try {
          const result = rateSession(
            latest.current,
            bookingId,
            latest.current.currentMemberId,
            ratingValue,
          );
          setState(result.state);
          return { ok: true, value: result.rating };
        } catch (error) {
          return failure(error);
        }
      },
      addOffer: (input) => {
        try {
          const result = createOffer(latest.current, latest.current.currentMemberId, input);
          setState(result.state);
          return { ok: true, value: result.offer };
        } catch (error) {
          return failure(error);
        }
      },
      resetDemo: () => setState(createSeedState()),
    }),
    [state],
  );

  return (
    <SkillSwapContext.Provider value={value}>
      {storageError && (
        <div
          className="fixed bottom-0 inset-x-0 z-50 bg-destructive text-destructive-foreground p-3"
          role="alert"
        >
          Browser storage unavailable. Changes will only last until refresh.
        </div>
      )}
      {children}
    </SkillSwapContext.Provider>
  );
}

export function useSkillSwap(): SkillSwapContextValue {
  const context = useContext(SkillSwapContext);
  if (!context) throw new Error("useSkillSwap must be used within SkillSwapProvider");
  return context;
}
