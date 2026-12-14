import { addDays, format, isSameDay } from "date-fns";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  ShieldCheck,
  Star,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Avatar, CreditToken } from "./Brand";
import { CategoryArtwork } from "./CategoryArtwork";
import { Confetti } from "./Confetti";
import { getBalance, getMember, getOfferRating, isSlotOccupied } from "@/lib/skillswap/rules";
import { useSkillSwap } from "@/lib/skillswap/store";
import type { Booking, SkillOffer } from "@/lib/skillswap/types";
import { cn } from "@/lib/utils";

export function BookingDialog({
  offer,
  onClose,
}: {
  offer: SkillOffer | null;
  onClose: () => void;
}) {
  const { state, book } = useSkillSwap();
  const [stage, setStage] = useState(1);
  const [selectedDay, setSelectedDay] = useState(0);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (offer) {
      setStage(1);
      setSlotId(null);
      setError("");
      setConfirmed(null);
      setSelectedDay(0);
      setNow(new Date());
    }
  }, [offer]);

  const days = useMemo(() => Array.from({ length: 8 }, (_, index) => addDays(now, index)), [now]);
  if (!offer) return null;
  const mentor = getMember(state, offer.mentorId);
  const rating = getOfferRating(state, offer.id);
  const own = offer.mentorId === state.currentMemberId;
  const balance = getBalance(state, state.currentMemberId);
  const selectedSlot = offer.slots.find((slot) => slot.id === slotId);
  const daySlots = offer.slots.filter((slot) =>
    isSameDay(new Date(slot.start), days[selectedDay] ?? now),
  );
  const futureOpenSlots = offer.slots.filter(
    (slot) => new Date(slot.start) > now && !isSlotOccupied(state, slot.id),
  );

  function confirmBooking() {
    if (!slotId) {
      setError("Choose an available date and time before continuing.");
      return;
    }
    const result = book(offer!.id, slotId);
    if (!result.ok) {
      setError(result.message);
      toast.error(result.message);
      return;
    }
    setConfirmed(result.value);
    setStage(4);
    setError("");
    toast.success(`${offer!.cost} credits reserved for your session`);
  }

  return (
    <Dialog
      open={Boolean(offer)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="grid-cols-1 max-h-[92vh] w-[calc(100%-24px)] max-w-[650px] overflow-y-auto rounded-[26px] border-border bg-card p-0 text-card-foreground shadow-2xl sm:rounded-[30px]">
        <div className="relative overflow-hidden border-b border-border bg-secondary px-6 py-5 sm:px-8">
          {stage === 4 && <Confetti />}
          <DialogTitle className="pr-8 font-display text-xl font-semibold tracking-[-0.035em]">
            {stage === 4 ? "Session booked" : "Book a session"}
          </DialogTitle>
          <DialogDescription className="mt-1.5 text-xs leading-5">
            {stage === 4
              ? "The credits are reserved and your mentor is expecting you."
              : "Choose a slot and review your credits before booking."}
          </DialogDescription>
          {stage < 4 && (
            <div className="mt-5 flex items-center gap-2" aria-label={`Booking step ${stage} of 3`}>
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex items-center gap-2">
                  <span
                    className={cn(
                      "grid size-6 place-items-center rounded-full text-[10px] font-bold transition-colors",
                      step <= stage
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {step < stage ? <Check className="size-3" /> : step}
                  </span>
                  {step < 3 && (
                    <span
                      className={cn("h-px w-7 sm:w-12", step < stage ? "bg-primary" : "bg-border")}
                    />
                  )}
                </div>
              ))}
              <span className="ml-2 text-[10px] font-semibold text-muted-foreground">
                {["Overview", "Choose a time", "Credit preview"][stage - 1]}
              </span>
            </div>
          )}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={stage}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
            className="p-6 sm:p-8"
          >
            {stage === 1 && (
              <>
                <div className="grid gap-6 sm:grid-cols-[180px_1fr] sm:items-center">
                  <div className="h-40 overflow-hidden rounded-2xl border border-border bg-secondary">
                    <CategoryArtwork category={offer.category} />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-muted-foreground">
                      {offer.category} · {offer.level}
                    </span>
                    <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.045em]">
                      {offer.title}
                    </h3>
                    <p className="mt-3 text-xs leading-5 text-muted-foreground">
                      {offer.description}
                    </p>
                  </div>
                </div>
                <div className="mt-6 flex items-center gap-3 rounded-2xl border border-border p-4">
                  {mentor && <Avatar member={mentor} size="lg" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">{mentor?.name}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">{mentor?.role}</p>
                  </div>
                  <div className="text-right text-xs font-semibold">
                    <p className="inline-flex items-center gap-1">
                      <Star className="size-3.5 fill-lime" />
                      {rating.average?.toFixed(1) ?? "New"}
                    </p>
                    <p className="mt-1 text-muted-foreground">{offer.duration} minutes</p>
                  </div>
                </div>
                {own && (
                  <p
                    role="alert"
                    className="mt-5 rounded-xl bg-peach/25 p-4 text-xs font-semibold leading-5"
                  >
                    This is your own offer. Switch members or explore another skill to book a
                    learning session.
                  </p>
                )}
                {!own && futureOpenSlots.length === 0 && (
                  <p
                    role="alert"
                    className="mt-5 rounded-xl bg-peach/25 p-4 text-xs font-semibold leading-5"
                  >
                    Fully Booked. All slots are occupied or in the past.
                  </p>
                )}
                <div className="mt-7 flex items-center justify-between gap-4">
                  <span className="flex items-center gap-2 font-display text-xl font-bold">
                    <CreditToken className="size-6 text-lime" />
                    {offer.cost} credits
                  </span>
                  <button
                    disabled={own || futureOpenSlots.length === 0}
                    onClick={() => {
                      setSelectedDay(
                        Math.max(
                          0,
                          days.findIndex((day) =>
                            futureOpenSlots.some((slot) => isSameDay(new Date(slot.start), day)),
                          ),
                        ),
                      );
                      setStage(2);
                    }}
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground transition-colors hover:bg-lime hover:text-forest disabled:opacity-45"
                  >
                    Choose a time <ArrowRight className="size-4" />
                  </button>
                </div>
              </>
            )}

            {stage === 2 && (
              <>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <CalendarDays className="size-4" />
                  Today and the next seven days
                </div>
                <div className="mt-4 grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {days.map((day, index) => {
                    const count = offer.slots.filter(
                      (slot) =>
                        isSameDay(new Date(slot.start), day) &&
                        new Date(slot.start) > now &&
                        !isSlotOccupied(state, slot.id),
                    ).length;
                    return (
                      <button
                        key={day.toISOString()}
                        onClick={() => {
                          setSelectedDay(index);
                          setSlotId(null);
                          setError("");
                        }}
                        className={cn(
                          "relative min-w-0 rounded-xl border px-1 py-2 text-center transition-colors",
                          selectedDay === index
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background hover:border-primary",
                        )}
                      >
                        <span className="block text-[10px] opacity-70">{format(day, "EEE")}</span>
                        <span className="mt-1 block font-display text-xl font-bold">
                          {format(day, "d")}
                        </span>
                        <span className="mt-1 block text-[10px] font-semibold">
                          {count
                            ? `${count} open`
                            : offer.slots.some((slot) => isSameDay(new Date(slot.start), day))
                              ? "Full"
                              : "—"}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-6 min-h-32">
                  <p className="text-xs font-bold">
                    Available times · {format(days[selectedDay] ?? now, "EEEE, MMM d")}
                  </p>
                  {daySlots.length ? (
                    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {daySlots.map((slot) => {
                        const past = new Date(slot.start) <= now;
                        const occupied = isSlotOccupied(state, slot.id);
                        const unavailable = past || occupied;
                        return (
                          <button
                            key={slot.id}
                            disabled={unavailable}
                            onClick={() => {
                              setSlotId(slot.id);
                              setError("");
                            }}
                            className={cn(
                              "relative rounded-xl border px-3 py-4 text-left transition-all",
                              slotId === slot.id
                                ? "border-primary bg-lime/35 shadow-sm"
                                : "border-border hover:border-primary",
                              unavailable && "border-dashed bg-muted opacity-55",
                            )}
                          >
                            <span className="block font-display text-lg font-bold">
                              {format(new Date(slot.start), "h:mm a")}
                            </span>
                            <span className="mt-1 block text-[10px] text-muted-foreground">
                              {past
                                ? "Past"
                                : occupied
                                  ? "Booked"
                                  : slotId === slot.id
                                    ? "Selected"
                                    : `${offer.duration} minutes`}
                            </span>
                            {slotId === slot.id && (
                              <motion.span
                                layoutId="selected-slot"
                                className="absolute right-2 top-2 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground"
                              >
                                <Check className="size-3" />
                              </motion.span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-3 rounded-2xl border border-dashed border-border p-7 text-center">
                      <Clock3 className="mx-auto size-5 text-muted-foreground" />
                      <p className="mt-2 text-xs font-semibold">No sessions on this date</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Try a day marked with open slots.
                      </p>
                    </div>
                  )}
                </div>
                {error && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl bg-destructive/10 p-3 text-xs font-semibold text-destructive"
                  >
                    {error}
                  </p>
                )}
                <div className="mt-6 flex justify-between gap-3">
                  <button
                    onClick={() => setStage(1)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-xs font-bold hover:bg-secondary"
                  >
                    <ArrowLeft className="size-4" />
                    Back
                  </button>
                  <button
                    onClick={() => {
                      if (!slotId) setError("Select an available time to continue.");
                      else setStage(3);
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground hover:bg-lime hover:text-forest"
                  >
                    Preview credits <ArrowRight className="size-4" />
                  </button>
                </div>
              </>
            )}

            {stage === 3 && selectedSlot && (
              <>
                <div className="rounded-2xl border border-border bg-secondary p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold text-muted-foreground">
                        You are booking
                      </p>
                      <p className="mt-1 font-display text-lg font-bold">{offer.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {format(new Date(selectedSlot.start), "EEE, MMM d · h:mm a")}
                      </p>
                    </div>
                    {mentor && <Avatar member={mentor} />}
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-border p-5 text-xs">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Current wallet balance</span>
                    <span className="font-bold text-foreground">{balance} credits</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Session cost</span>
                    <span className="font-bold text-destructive">− {offer.cost} credits</span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-3 text-sm">
                    <span className="font-semibold">Balance after booking</span>
                    <motion.span
                      key={balance - offer.cost}
                      initial={{ scale: 1.15 }}
                      animate={{ scale: 1 }}
                      className={cn(
                        "font-display text-lg font-bold",
                        balance < offer.cost && "text-destructive",
                      )}
                    >
                      {balance - offer.cost} credits
                    </motion.span>
                  </div>
                </div>
                {balance < offer.cost && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl bg-destructive/10 p-3 text-xs font-semibold text-destructive"
                  >
                    You need {offer.cost} credits but only have {balance}. Teach a session to earn
                    more.
                  </p>
                )}
                <div className="mt-5 flex gap-3 rounded-xl bg-secondary p-4">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0" />
                  <p className="text-[11px] leading-5 text-muted-foreground">
                    <span className="font-bold text-foreground">Cancellation policy:</span> full
                    refund at least two hours before the session. Later cancellations return 50%,
                    rounded down. Credits are earned by the mentor only after completion.
                  </p>
                </div>
                {error && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl bg-destructive/10 p-3 text-xs font-semibold text-destructive"
                  >
                    {error}
                  </p>
                )}
                <div className="mt-6 flex justify-between gap-3">
                  <button
                    onClick={() => setStage(2)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-xs font-bold hover:bg-secondary"
                  >
                    <ArrowLeft className="size-4" />
                    Back
                  </button>
                  <button
                    onClick={confirmBooking}
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground hover:bg-lime hover:text-forest"
                  >
                    Confirm · {offer.cost} credits <Check className="size-4" />
                  </button>
                </div>
              </>
            )}

            {stage === 4 && confirmed && (
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 220, damping: 15 }}
                  className="mx-auto grid size-20 place-items-center rounded-full bg-lime text-forest shadow-lg"
                >
                  <motion.svg viewBox="0 0 40 40" className="size-11" fill="none">
                    <motion.path
                      d="m10 21 7 7 14-17"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ delay: 0.2, duration: 0.5 }}
                    />
                  </motion.svg>
                </motion.div>
                <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  Booking {confirmed.id}
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.04em]">
                  {offer.title}
                </h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  {format(new Date(confirmed.start), "EEEE, MMMM d · h:mm a")}
                  <br />
                  with {mentor?.name}
                </p>
                <div className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-xl bg-secondary px-4 py-3 text-xs font-semibold">
                  <CreditToken className="size-5 text-lime" />
                  {confirmed.cost} credits reserved from your wallet
                </div>
                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link
                    to="/sessions"
                    onClick={onClose}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground"
                  >
                    View My Sessions <ArrowRight className="size-4" />
                  </Link>
                  <button
                    onClick={onClose}
                    className="min-h-12 rounded-xl border border-border px-5 text-xs font-bold hover:bg-secondary"
                  >
                    Back to marketplace
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
