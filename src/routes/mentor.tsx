import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { AnimatePresence, motion } from "motion/react";
import {
  Award,
  BookOpen,
  Check,
  ChevronRight,
  CircleCheck,
  Clock3,
  Coins,
  Plus,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Avatar, CreditToken } from "@/components/Brand";
import { CategoryArtwork } from "@/components/CategoryArtwork";
import { Confetti } from "@/components/Confetti";
import { OfferForm } from "@/components/OfferForm";
import { Reveal } from "@/components/Reveal";
import {
  availableSlots,
  getBalance,
  getMember,
  getOffer,
  getOfferRating,
} from "@/lib/skillswap/rules";
import { useSkillSwap } from "@/lib/skillswap/store";
import type { Booking } from "@/lib/skillswap/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/mentor")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Mentor Desk — SkillSwap" },
      {
        name: "description",
        content:
          "Create skill offers, manage incoming bookings, complete teaching sessions and earn time credits on SkillSwap.",
      },
      { property: "og:title", content: "Mentor Desk — Share what you know" },
      {
        property: "og:description",
        content: "A thoughtful teaching workspace for SkillSwap peer mentors.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MentorPage,
});

const MILESTONES = [
  { count: 1, title: "First exchange", copy: "Completed your first teaching session" },
  { count: 3, title: "Trusted guide", copy: "Three learners reached through your skills" },
  { count: 5, title: "Community builder", copy: "Five completed teaching sessions" },
  { count: 10, title: "Knowledge champion", copy: "Ten completed teaching sessions" },
];

function IncomingBooking({
  booking,
  now,
  onComplete,
}: {
  booking: Booking;
  now: Date;
  onComplete: (booking: Booking) => void;
}) {
  const { state } = useSkillSwap();
  const offer = getOffer(state, booking.offerId);
  const learner = getMember(state, booking.learnerId);
  const eligible = booking.status === "Booked" && new Date(booking.start) <= now;
  return (
    <motion.article
      layout
      className="grid gap-4 border-b border-border p-5 last:border-0 md:grid-cols-[1.2fr_1fr_auto] md:items-center"
    >
      <div className="flex items-center gap-3">
        {learner && <Avatar member={learner} />}
        <div className="min-w-0">
          <p className="truncate text-xs font-bold">{learner?.name}</p>
          <p className="mt-1 truncate text-[11px] text-muted-foreground">{offer?.title}</p>
          <p className="mt-1 font-mono text-[9px] text-muted-foreground">{booking.id}</p>
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold">
          {format(new Date(booking.start), "EEE, MMM d · h:mm a")}
        </p>
        <p className="mt-1.5 text-[10px] text-muted-foreground">
          {booking.duration} min · {booking.cost} credits
        </p>
        <span
          className={cn(
            "mt-2 inline-flex rounded-md px-2 py-1 text-[9px] font-bold",
            booking.status === "Booked"
              ? "bg-lime/25"
              : booking.status === "Completed"
                ? "bg-lavender/25"
                : "bg-peach/25",
          )}
        >
          {booking.status}
        </span>
      </div>
      <div className="md:text-right">
        {booking.status === "Booked" && (
          <button
            onClick={() => onComplete(booking)}
            disabled={!eligible}
            title={
              eligible
                ? "Mark this teaching session complete"
                : "Completion unlocks at the scheduled start time"
            }
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-3 text-[11px] font-bold text-primary-foreground hover:bg-lime hover:text-forest disabled:bg-secondary disabled:text-muted-foreground disabled:opacity-70"
          >
            {eligible ? (
              <>
                <Check className="size-4" />
                Complete & earn
              </>
            ) : (
              <>
                <Clock3 className="size-4" />
                Unlocks at start
              </>
            )}
          </button>
        )}
        {booking.status === "Completed" && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
            <CircleCheck className="size-4" />
            Credits earned
          </span>
        )}
      </div>
    </motion.article>
  );
}

function MentorPage() {
  const { state, complete } = useSkillSwap();
  const [formOpen, setFormOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [earned, setEarned] = useState<number | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 5_000);
    return () => window.clearInterval(timer);
  }, []);
  const offers = state.offers.filter((offer) => offer.mentorId === state.currentMemberId);
  const incoming = useMemo(
    () =>
      state.bookings
        .filter((booking) => booking.mentorId === state.currentMemberId)
        .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()),
    [state],
  );
  const completed = incoming.filter((booking) => booking.status === "Completed").length;
  const teachingCredits =
    getBalance(state, state.currentMemberId) -
    10 -
    state.ledger
      .filter((entry) => entry.memberId === state.currentMemberId && entry.type !== "Earning")
      .reduce((sum, entry) => sum + entry.amount, 0);
  const activeIncoming = incoming.filter((booking) => booking.status === "Booked").length;
  const leaderboard = state.members
    .map((item) => ({
      member: item,
      count: state.bookings.filter(
        (booking) => booking.mentorId === item.id && booking.status === "Completed",
      ).length,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count || a.member.name.localeCompare(b.member.name));
  const nextMilestone = MILESTONES.find((milestone) => completed < milestone.count);

  function completeBooking(booking: Booking) {
    const result = complete(booking.id);
    if (!result.ok) {
      setError(result.message);
      toast.error(result.message);
      return;
    }
    setNow(new Date());
    setEarned(result.value);
    setError("");
    toast.success(`${result.value} teaching credits added to your wallet`);
    window.setTimeout(() => setEarned(null), 4000);
  }

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
      <AnimatePresence>
        {earned !== null && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed left-1/2 top-24 z-50 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-lime bg-dark-forest px-5 py-4 text-cream shadow-2xl"
          >
            <Confetti />
            <CreditToken className="size-7 text-lime" />
            <div>
              <p className="text-xs font-bold">+{earned} credits earned</p>
              <p className="mt-1 text-[10px] text-cream/60">
                Your teaching made an exchange possible.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="statistics">
        {[
          {
            label: "Skills offered",
            value: offers.length,
            note: "Live in the marketplace",
            icon: BookOpen,
            bg: "bg-lavender/25",
          },
          {
            label: "Incoming bookings",
            value: activeIncoming,
            note: "Active learning sessions",
            icon: Users,
            bg: "bg-peach/25",
          },
          {
            label: "Completed teaching",
            value: completed,
            note: "Sessions completed",
            icon: CircleCheck,
            bg: "bg-sage/30",
          },
          {
            label: "Teaching earnings",
            value: teachingCredits,
            note: "Credits from completions",
            icon: Coins,
            bg: "bg-lime/25",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-2xl border border-border bg-card p-5">
              <span className={cn("grid size-9 place-items-center rounded-xl", item.bg)}>
                <Icon className="size-4" />
              </span>
              <p className="mt-5 font-display text-3xl font-semibold tracking-[-0.05em]">
                {item.value}
              </p>
              <p className="mt-1 text-xs font-bold">{item.label}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">{item.note}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-12 grid gap-10 xl:grid-cols-[1.45fr_.75fr]">
        <div>
          <Reveal>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Your teaching catalogue
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.04em]">
                  My skill offers
                </h2>
              </div>
              <button
                onClick={() => setFormOpen(true)}
                className="grid size-11 place-items-center rounded-xl border border-border bg-card hover:bg-secondary"
                aria-label="Create another skill offer"
              >
                <Plus className="size-5" />
              </button>
            </div>
            {offers.length ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {offers.map((offer) => {
                  const rating = getOfferRating(state, offer.id);
                  const open = availableSlots(state, offer).length;
                  return (
                    <motion.article
                      layout
                      key={offer.id}
                      className="overflow-hidden rounded-[22px] border border-border bg-card card-shadow"
                    >
                      <div className="h-36 border-b border-border bg-secondary">
                        <CategoryArtwork category={offer.category} />
                      </div>
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[10px] font-semibold text-muted-foreground">
                              {offer.category} · {offer.level}
                            </p>
                            <h3 className="mt-2 font-display text-lg font-semibold leading-6">
                              {offer.title}
                            </h3>
                          </div>
                          <span className="inline-flex items-center gap-1 text-sm font-bold">
                            <CreditToken className="size-5 text-lime" />
                            {offer.cost}
                          </span>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-x-3 gap-y-2 text-[10px] text-muted-foreground">
                          <span>{offer.duration} min</span>
                          <span>{open} open slots</span>
                          <span className="ml-auto inline-flex items-center gap-1 font-semibold text-foreground">
                            <Star className="size-3 fill-lime" />
                            {rating.average?.toFixed(1) ?? "New"}
                            {rating.count > 0 && ` (${rating.count})`}
                          </span>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 rounded-[24px] border border-dashed border-border bg-card p-10 text-center">
                <Sparkles className="mx-auto size-7 text-lime" />
                <h3 className="mt-4 font-display text-xl font-semibold">
                  Your knowledge belongs here.
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-muted-foreground">
                  Create your first offer with a clear outcome and at least one future time slot.
                </p>
                <button
                  onClick={() => setFormOpen(true)}
                  className="mt-5 min-h-11 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground"
                >
                  Create your first offer
                </button>
              </div>
            )}
          </Reveal>

          <Reveal className="mt-10">
            <div id="incoming" tabIndex={-1}>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Learners counting on you
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.04em]">
                Incoming bookings
              </h2>
              <p className="mt-2 text-xs text-muted-foreground">
                Sorted by session start · completion unlocks at the actual start time
              </p>
            </div>
            {error && (
              <p
                role="alert"
                className="mt-4 rounded-xl bg-destructive/10 p-4 text-xs font-semibold text-destructive"
              >
                {error}
              </p>
            )}
            <div className="mt-5 overflow-hidden rounded-[24px] border border-border bg-card">
              {incoming.length ? (
                <AnimatePresence>
                  {incoming.map((booking) => (
                    <IncomingBooking
                      key={booking.id}
                      booking={booking}
                      now={now}
                      onComplete={completeBooking}
                    />
                  ))}
                </AnimatePresence>
              ) : (
                <div className="p-10 text-center">
                  <Users className="mx-auto size-6 text-muted-foreground" />
                  <p className="mt-3 text-xs leading-6 text-muted-foreground">
                    No learners have booked your offers yet.
                    <br />
                    Your incoming sessions will appear here.
                  </p>
                </div>
              )}
            </div>
          </Reveal>
        </div>

        <aside className="space-y-8">
          <Reveal delay={0.08}>
            <div className="rounded-[24px] border border-border bg-card p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-peach/25">
                  <Award className="size-5" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold">Teaching milestones</h2>
                  <p className="text-[10px] text-muted-foreground">
                    Earned through real completions
                  </p>
                </div>
              </div>
              <div className="mt-6 space-y-5">
                {MILESTONES.map((milestone) => {
                  const achieved = completed >= milestone.count;
                  return (
                    <div
                      key={milestone.count}
                      className={cn("flex gap-3", !achieved && "opacity-45")}
                    >
                      <span
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-full border text-[10px] font-bold",
                          achieved
                            ? "border-lime bg-lime text-forest"
                            : "border-border bg-secondary",
                        )}
                      >
                        {achieved ? <Check className="size-4" /> : milestone.count}
                      </span>
                      <div>
                        <p className="text-xs font-bold">{milestone.title}</p>
                        <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                          {milestone.copy}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
              {nextMilestone && (
                <div className="mt-6 border-t border-border pt-5">
                  <div className="flex justify-between text-[10px] font-semibold">
                    <span>Next: {nextMilestone.title}</span>
                    <span>
                      {completed}/{nextMilestone.count}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${Math.min(100, (completed / nextMilestone.count) * 100)}%`,
                      }}
                      className="h-full bg-lime"
                    />
                  </div>
                </div>
              )}
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="rounded-[24px] bg-dark-forest p-6 text-cream">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-lime">
                Community leaderboard
              </p>
              <h2 className="mt-2 font-display text-xl font-semibold">
                Generosity, measured in sessions.
              </h2>
              <p className="mt-2 text-[10px] leading-5 text-cream/55">
                Ranked by completed teaching sessions. Tied mentors share a rank; names break the
                display order.
              </p>
              <div className="mt-6">
                {leaderboard.length ? (
                  <div className="space-y-3">
                    {leaderboard.map((item, index) => {
                      const rank =
                        1 +
                        leaderboard
                          .slice(0, index)
                          .filter((previous) => previous.count > item.count).length;
                      return (
                        <div
                          key={item.member.id}
                          className={cn(
                            "flex items-center gap-3 rounded-xl border p-3",
                            item.member.id === state.currentMemberId
                              ? "border-lime/50 bg-lime/10"
                              : "border-cream/10 bg-cream/[0.04]",
                          )}
                        >
                          <span className="w-5 text-center font-display text-sm font-bold text-lime">
                            {rank}
                          </span>
                          <Avatar member={item.member} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold">{item.member.name}</p>
                            <p className="mt-0.5 text-[9px] text-cream/50">
                              {item.count} completed
                            </p>
                          </div>
                          <ChevronRight className="size-3.5 text-cream/35" />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-cream/15 p-5 text-center text-[11px] leading-5 text-cream/55">
                    No teaching sessions have been completed yet. The first exchange will start the
                    board.
                  </p>
                )}
              </div>
            </div>
          </Reveal>
        </aside>
      </div>
      <OfferForm open={formOpen} onClose={() => setFormOpen(false)} />
    </div>
  );
}
