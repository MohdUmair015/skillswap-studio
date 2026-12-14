import { createFileRoute, Link } from "@tanstack/react-router";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  formatDistanceToNow,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { AnimatePresence, motion } from "motion/react";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock3,
  LayoutList,
  RotateCcw,
  Star,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Avatar, CreditToken } from "@/components/Brand";
import { Confetti } from "@/components/Confetti";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getMember, getOffer, getRefund } from "@/lib/skillswap/rules";
import { useSkillSwap } from "@/lib/skillswap/store";
import type { Booking, SessionStatus } from "@/lib/skillswap/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/sessions")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "My Sessions — SkillSwap" },
      {
        name: "description",
        content:
          "Manage SkillSwap bookings, view your learning calendar, cancel with a clear refund preview and rate completed sessions.",
      },
      { property: "og:title", content: "My Learning Sessions — SkillSwap" },
      {
        property: "og:description",
        content:
          "Your peer-learning schedule, cancellations and ratings in one organised workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SessionsPage,
});

function StatusBadge({ status }: { status: SessionStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-bold",
        status === "Booked" && "bg-lime/25",
        status === "Completed" && "bg-lavender/25",
        status === "Cancelled" && "bg-peach/25",
      )}
    >
      {status === "Booked" ? (
        <Clock3 className="size-3" />
      ) : status === "Completed" ? (
        <CircleCheck className="size-3" />
      ) : (
        <CircleX className="size-3" />
      )}
      {status}
    </span>
  );
}

function SessionCard({
  booking,
  onCancel,
  onRate,
}: {
  booking: Booking;
  onCancel: (booking: Booking) => void;
  onRate: (booking: Booking) => void;
}) {
  const { state } = useSkillSwap();
  const offer = getOffer(state, booking.offerId);
  const mentor = getMember(state, booking.mentorId);
  const rating = state.ratings.find((item) => item.bookingId === booking.id);
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="grid gap-5 border-b border-border p-5 last:border-0 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center"
    >
      <div className="flex gap-4">
        <div className="hidden w-[74px] shrink-0 rounded-2xl border border-border bg-secondary py-3 text-center sm:block">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {format(new Date(booking.start), "MMM")}
          </p>
          <p className="mt-1 font-display text-3xl font-semibold">
            {format(new Date(booking.start), "d")}
          </p>
          <p className="mt-1 text-[10px] text-muted-foreground">
            {format(new Date(booking.start), "EEE")}
          </p>
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={booking.status} />
            <span className="font-mono text-[9px] text-muted-foreground">{booking.id}</span>
          </div>
          <h3 className="mt-3 font-display text-xl font-semibold tracking-[-0.035em]">
            {offer?.title ?? "SkillSwap session"}
          </h3>
          <div className="mt-3 flex items-center gap-2">
            {mentor && <Avatar member={mentor} size="sm" />}
            <span className="text-xs font-semibold">{mentor?.name}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-muted-foreground">
            <span className="sm:hidden">{format(new Date(booking.start), "EEE, MMM d")}</span>
            <span>{format(new Date(booking.start), "h:mm a")}</span>
            <span>{booking.duration} minutes</span>
            <span className="inline-flex items-center gap-1 font-semibold text-foreground">
              <CreditToken className="size-4 text-lime" />
              {booking.cost} credits
            </span>
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 lg:justify-end">
        {booking.status === "Booked" && (
          <button
            onClick={() => onCancel(booking)}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border px-3 text-xs font-bold hover:bg-peach/20"
          >
            <XCircle className="size-4" />
            Cancel session
          </button>
        )}
        {booking.status === "Completed" &&
          (rating ? (
            <div className="rounded-xl bg-secondary px-4 py-3">
              <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                Your rating
              </p>
              <p
                className="mt-1 text-sm tracking-[0.1em] text-foreground"
                aria-label={`${rating.value} out of 5 stars`}
              >
                {"★".repeat(rating.value)}
                <span className="text-border">{"★".repeat(5 - rating.value)}</span>
              </p>
            </div>
          ) : (
            <button
              onClick={() => onRate(booking)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground hover:bg-lime hover:text-forest"
            >
              <Star className="size-4" />
              Rate session
            </button>
          ))}
        {booking.status === "Cancelled" && (
          <span className="text-[11px] font-semibold text-muted-foreground">Slot released</span>
        )}
      </div>
    </motion.article>
  );
}

function CancelDialog({ booking, onClose }: { booking: Booking | null; onClose: () => void }) {
  const { state, cancel } = useSkillSwap();
  const [error, setError] = useState("");
  if (!booking) return null;
  const offer = getOffer(state, booking.offerId);
  const mentor = getMember(state, booking.mentorId);
  const refund = getRefund(booking.cost, booking.start);
  function confirm() {
    if (getRefund(booking!.cost, booking!.start).percentage !== refund.percentage) {
      setError("The refund window has changed. Review the new amount before confirming again.");
      return;
    }
    const result = cancel(booking!.id);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    toast.success(
      `Session cancelled · ${result.value} ${result.value === 1 ? "credit" : "credits"} refunded`,
    );
    onClose();
  }
  return (
    <Dialog
      open={Boolean(booking)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="w-[calc(100%-24px)] max-w-[500px] rounded-[26px] border-border bg-card p-6 text-card-foreground sm:p-8">
        <span className="grid size-12 place-items-center rounded-2xl bg-peach/30">
          <RotateCcw className="size-5" />
        </span>
        <DialogTitle className="mt-4 font-display text-2xl font-semibold tracking-[-0.04em]">
          Cancel this session?
        </DialogTitle>
        <DialogDescription className="mt-2 text-xs leading-5">
          Future slots reopen immediately. Late cancellations return half the credits, rounded down.
        </DialogDescription>
        <div className="mt-6 rounded-2xl border border-border bg-secondary p-5">
          <p className="font-display text-lg font-semibold">{offer?.title}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {format(new Date(booking.start), "EEEE, MMM d · h:mm a")} with {mentor?.name}
          </p>
          <p className="mt-2 text-[11px] font-semibold">
            {new Date(booking.start) > new Date() ? "Starts" : "Started"}{" "}
            {formatDistanceToNow(new Date(booking.start), { addSuffix: true })}
          </p>
        </div>
        <div className="mt-5 space-y-3 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Original session cost</span>
            <strong>{booking.cost} credits</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Applicable refund</span>
            <strong>{refund.percentage}%</strong>
          </div>
          <div className="flex justify-between rounded-xl bg-lime/20 p-3">
            <span>Returned to your wallet</span>
            <strong>+{refund.refund} credits</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Moved to forfeiture reserve</span>
            <strong>{refund.forfeited} credits</strong>
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-4 text-xs font-semibold text-destructive">
            {error}
          </p>
        )}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            onClick={onClose}
            className="min-h-11 rounded-xl border border-border px-4 text-xs font-bold"
          >
            Keep my session
          </button>
          <button
            onClick={confirm}
            className="min-h-11 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground"
          >
            Confirm cancellation
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function RatingDialog({ booking, onClose }: { booking: Booking | null; onClose: () => void }) {
  const { state, rate } = useSkillSwap();
  const [selected, setSelected] = useState(0);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  if (!booking) return null;
  const offer = getOffer(state, booking.offerId);
  function submit() {
    const result = rate(booking!.id, selected);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setSuccess(true);
    toast.success("Your rating is now part of this offer");
  }
  return (
    <Dialog
      open={Boolean(booking)}
      onOpenChange={(open) => {
        if (!open) {
          setSelected(0);
          setSuccess(false);
          setError("");
          onClose();
        }
      }}
    >
      <DialogContent className="relative w-[calc(100%-24px)] max-w-[480px] rounded-[26px] border-border bg-card p-6 text-center text-card-foreground sm:p-8">
        {success && <Confetti />}
        {success ? (
          <div>
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="mx-auto grid size-16 place-items-center rounded-full bg-lime text-forest"
            >
              <Check className="size-7" />
            </motion.span>
            <DialogTitle className="mt-5 font-display text-2xl font-semibold">
              Thank you for the feedback.
            </DialogTitle>
            <DialogDescription className="mt-3 text-xs leading-5">
              Your {selected}-star rating helps other learners choose their next session with
              confidence.
            </DialogDescription>
            <button
              onClick={onClose}
              className="mt-7 min-h-11 rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <DialogTitle className="font-display text-2xl font-semibold tracking-[-0.04em]">
              How was your session?
            </DialogTitle>
            <DialogDescription className="mt-2 text-xs">
              {offer?.title} · one rating per completed session
            </DialogDescription>
            <div
              className="mt-8 flex justify-center gap-2"
              role="radiogroup"
              aria-label="Session rating"
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <motion.button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={selected === value}
                  aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                  onClick={() => {
                    setSelected(value);
                    setError("");
                  }}
                  whileHover={{ scale: 1.15, y: -3 }}
                  whileTap={{ scale: 0.85 }}
                  animate={selected >= value ? { scale: [1, 1.2, 1] } : { scale: 1 }}
                  className="grid size-12 place-items-center rounded-xl transition-colors hover:bg-lime/20"
                >
                  <Star
                    className={cn(
                      "size-8",
                      selected >= value ? "fill-lime text-forest" : "text-border",
                    )}
                  />
                </motion.button>
              ))}
            </div>
            <p className="mt-4 h-5 text-xs font-semibold text-muted-foreground">
              {selected
                ? ["", "Needs work", "Fair", "Good", "Very good", "Exceptional"][selected]
                : "Choose from one to five stars"}
            </p>
            {error && (
              <p role="alert" className="mt-3 text-xs font-semibold text-destructive">
                {error}
              </p>
            )}
            <button
              onClick={submit}
              className="mt-6 min-h-12 w-full rounded-xl bg-primary text-xs font-bold text-primary-foreground disabled:opacity-45"
              disabled={!selected}
            >
              Submit {selected ? `${selected}-star ` : ""}rating
            </button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function SessionCalendar({ bookings }: { bookings: Booking[] }) {
  const { state } = useSkillSwap();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState<Date | undefined>();
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month)),
    end: endOfWeek(endOfMonth(month)),
  });
  const selectedSessions = selected
    ? bookings.filter((booking) => isSameDay(new Date(booking.start), selected))
    : [];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(320px,.9fr)_1.1fr]">
      <div className="rounded-[24px] border border-border bg-card p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              setSelected(undefined);
              setMonth(addMonths(month, -1));
            }}
            className="grid size-10 place-items-center rounded-xl hover:bg-secondary"
            aria-label="Previous month"
          >
            <ChevronLeft className="size-4" />
          </button>
          <h2 className="font-display text-lg font-semibold">{format(month, "MMMM yyyy")}</h2>
          <button
            onClick={() => {
              setSelected(undefined);
              setMonth(addMonths(month, 1));
            }}
            className="grid size-10 place-items-center rounded-xl hover:bg-secondary"
            aria-label="Next month"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
        <div className="mt-5 grid grid-cols-7 text-center text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <span key={day} className="py-2">
              {day}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const daySessions = bookings.filter((booking) =>
              isSameDay(new Date(booking.start), day),
            );
            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelected(day)}
                className={cn(
                  "relative aspect-square rounded-xl text-xs font-semibold transition-colors hover:bg-secondary",
                  !isSameMonth(day, month) && "text-muted-foreground/40",
                  isToday(day) && "ring-1 ring-primary",
                  selected &&
                    isSameDay(day, selected) &&
                    "bg-primary text-primary-foreground hover:bg-primary",
                )}
                aria-label={`${format(day, "MMMM d")}${daySessions.length ? `, ${daySessions.length} sessions` : ""}`}
              >
                <span>{format(day, "d")}</span>
                {daySessions.length > 0 && (
                  <span className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 gap-0.5">
                    {daySessions.slice(0, 3).map((booking) => (
                      <i
                        key={booking.id}
                        className={cn(
                          "size-1 rounded-full",
                          booking.status === "Booked"
                            ? "bg-lime"
                            : booking.status === "Completed"
                              ? "bg-lavender"
                              : "bg-peach",
                        )}
                      />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex gap-4 text-[9px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <i className="size-1.5 rounded-full bg-lime" />
            Booked
          </span>
          <span className="inline-flex items-center gap-1">
            <i className="size-1.5 rounded-full bg-lavender" />
            Completed
          </span>
          <span className="inline-flex items-center gap-1">
            <i className="size-1.5 rounded-full bg-peach" />
            Cancelled
          </span>
        </div>
      </div>
      <div className="overflow-hidden rounded-[24px] border border-border bg-card">
        <div className="border-b border-border bg-secondary p-5">
          <h2 className="font-display text-lg font-semibold">
            {selected ? format(selected, "EEEE, MMMM d") : "Choose a date"}
          </h2>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {selected
              ? `${selectedSessions.length} ${selectedSessions.length === 1 ? "session" : "sessions"}`
              : "Dates with coloured dots contain your sessions"}
          </p>
        </div>
        {selected ? (
          selectedSessions.length ? (
            <div>
              {selectedSessions.map((booking) => {
                const offer = getOffer(state, booking.offerId);
                const mentor = getMember(state, booking.mentorId);
                return (
                  <div key={booking.id} className="border-b border-border p-5 last:border-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <StatusBadge status={booking.status} />
                        <h3 className="mt-3 font-display text-lg font-semibold">{offer?.title}</h3>
                        <p className="mt-2 text-xs text-muted-foreground">
                          {format(new Date(booking.start), "h:mm a")} · {mentor?.name} ·{" "}
                          {booking.cost} credits
                        </p>
                        <p className="mt-2 font-mono text-[9px] text-muted-foreground">
                          {booking.id}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="p-10 text-center text-xs text-muted-foreground">
              No sessions on this date. A little open space for something new.
            </p>
          )
        ) : (
          <div className="grid min-h-56 place-items-center p-8 text-center">
            <div>
              <CalendarDays className="mx-auto size-7 text-muted-foreground" />
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                Select any highlighted day to see its session details.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SessionsPage() {
  const { state } = useSkillSwap();
  const [tab, setTab] = useState<SessionStatus>("Booked");
  const [view, setView] = useState<"list" | "calendar">("list");
  const [cancelBooking, setCancelBooking] = useState<Booking | null>(null);
  const [rateBooking, setRateBooking] = useState<Booking | null>(null);
  const sessions = useMemo(
    () =>
      state.bookings
        .filter((booking) => booking.learnerId === state.currentMemberId)
        .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()),
    [state],
  );
  const filtered = sessions.filter((booking) => booking.status === tab);
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
      {" "}
      <div className="sessiontabs flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(["Booked", "Completed", "Cancelled"] as const).map((status) => (
            <button
              key={status}
              onClick={() => {
                setTab(status);
                setView("list");
              }}
              className={cn(
                "relative min-h-11 shrink-0 rounded-xl px-4 text-xs font-bold",
                tab === status
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card hover:bg-secondary",
              )}
            >
              {status}
              <span
                className={cn(
                  "ml-2 rounded-md px-1.5 py-0.5 text-[10px]",
                  tab === status ? "bg-primary-foreground/15" : "bg-secondary",
                )}
              >
                {sessions.filter((booking) => booking.status === status).length}
              </span>
            </button>
          ))}
        </div>
        <div className="flex w-fit rounded-xl border border-border bg-card p-1">
          <button
            onClick={() => setView("list")}
            className={cn(
              "inline-flex min-h-9 items-center gap-2 rounded-lg px-3 text-[11px] font-bold",
              view === "list" ? "bg-secondary" : "text-muted-foreground",
            )}
          >
            <LayoutList className="size-4" />
            Timeline
          </button>
          <button
            onClick={() => setView("calendar")}
            className={cn(
              "inline-flex min-h-9 items-center gap-2 rounded-lg px-3 text-[11px] font-bold",
              view === "calendar" ? "bg-secondary" : "text-muted-foreground",
            )}
          >
            <CalendarDays className="size-4" />
            Calendar
          </button>
        </div>
      </div>
      <div className="mt-6">
        {view === "calendar" ? (
          <SessionCalendar bookings={sessions} />
        ) : (
          <div className="overflow-hidden rounded-[24px] border border-border bg-card">
            {filtered.length ? (
              <AnimatePresence mode="popLayout">
                {filtered.map((booking) => (
                  <SessionCard
                    key={booking.id}
                    booking={booking}
                    onCancel={setCancelBooking}
                    onRate={setRateBooking}
                  />
                ))}
              </AnimatePresence>
            ) : (
              <div className="px-6 py-16 text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-secondary">
                  {tab === "Booked" ? (
                    <CalendarDays className="size-6" />
                  ) : tab === "Completed" ? (
                    <CircleCheck className="size-6" />
                  ) : (
                    <CircleX className="size-6" />
                  )}
                </span>
                <h2 className="mt-5 font-display text-xl font-semibold">
                  No {tab.toLowerCase()} sessions here.
                </h2>
                <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-muted-foreground">
                  {tab === "Booked"
                    ? "Explore the marketplace and make time for a skill you have been curious about."
                    : tab === "Completed"
                      ? "Completed learning sessions will appear here, ready for your feedback."
                      : "Cancelled sessions and their refund records will stay visible here."}
                </p>
                {tab === "Booked" && (
                  <Link
                    to="/"
                    className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground"
                  >
                    Explore skills
                  </Link>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      <CancelDialog
        key={cancelBooking?.id ?? "no-cancel"}
        booking={cancelBooking}
        onClose={() => setCancelBooking(null)}
      />
      <RatingDialog
        key={rateBooking?.id ?? "no-rate"}
        booking={rateBooking}
        onClose={() => setRateBooking(null)}
      />
    </div>
  );
}
