import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Check, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { SkillCard } from "@/components/SkillCard";
import { BookingDialog } from "@/components/BookingDialog";
import { CATEGORIES, type Category, type Level, type SkillOffer } from "@/lib/skillswap/types";
import { availableSlots, getMember, getOfferRating, isFullyBooked } from "@/lib/skillswap/rules";
import { useSkillSwap } from "@/lib/skillswap/store";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "SkillSwap — The Living Atlas" },
      {
        name: "description",
        content:
          "Discover peer-led programming, design, music, language and academic sessions. Exchange time credits, not money.",
      },
      { property: "og:title", content: "SkillSwap — The Living Atlas" },
      {
        property: "og:description",
        content:
          "Know something. Teach something. Become more. Explore the student skill marketplace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Marketplace,
});

function Marketplace() {
  const { state, dismissIntro } = useSkillSwap();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | Category>("All");
  const [level, setLevel] = useState<"All" | Level>("All");
  const [sort, setSort] = useState("recommended");
  const [selectedOffer, setSelectedOffer] = useState<SkillOffer | null>(null);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const result = state.offers.filter((offer) => {
      const mentor = getMember(state, offer.mentorId);
      return (
        (!normalized ||
          offer.title.toLowerCase().includes(normalized) ||
          mentor?.name.toLowerCase().includes(normalized)) &&
        (category === "All" || offer.category === category) &&
        (level === "All" || offer.level === level)
      );
    });
    return [...result].sort((a, b) => {
      if (sort === "cost-asc") return a.cost - b.cost;
      if (sort === "cost-desc") return b.cost - a.cost;
      if (sort === "rating")
        return (
          (getOfferRating(state, b.id).average ?? -1) - (getOfferRating(state, a.id).average ?? -1)
        );
      return availableSlots(state, b).length - availableSlots(state, a).length;
    });
  }, [state, query, category, level, sort]);

  const recommendations = useMemo(() => {
    const bookedCategories = new Set(
      state.bookings
        .filter((booking) => booking.learnerId === state.currentMemberId)
        .map((booking) => getOfferCategory(state, booking.offerId)),
    );
    const hasHistory = bookedCategories.size > 0;
    const matches = state.offers.filter(
      (offer) =>
        offer.mentorId !== state.currentMemberId &&
        !isFullyBooked(state, offer) &&
        (!hasHistory || bookedCategories.has(offer.category)),
    );
    const pool =
      matches.length > 0
        ? matches
        : state.offers.filter(
            (offer) => offer.mentorId !== state.currentMemberId && !isFullyBooked(state, offer),
          );
    return {
      hasHistory: hasHistory && matches.length > 0,
      offers: [...pool]
        .sort(
          (a, b) =>
            (getOfferRating(state, b.id).average ?? 0) - (getOfferRating(state, a.id).average ?? 0),
        )
        .slice(0, 3),
    };
  }, [state]);

  function clearFilters() {
    setQuery("");
    setCategory("All");
    setLevel("All");
    setSort("recommended");
  }
  return (
    <>
      <section
        id="discover"
        tabIndex={-1}
        className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-14"
      >
        <h2 className="section-title">
          Skill <em>Marketplace</em>
        </h2>
        {!state.introDismissed && (
          <div className="intro">
            <p>
              Start with 10 credits. Spend them to book a session and earn them by teaching. Switch
              demo members from the avatar above.
            </p>
            <button aria-label="Dismiss introduction" onClick={dismissIntro}>
              <X size={17} />
            </button>
          </div>
        )}
        <div className="filters">
          {" "}
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_190px_180px_190px]">
            <label className="relative">
              <span className="sr-only">Search by skill or mentor</span>
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search a skill or mentor…"
                className="h-12 w-full rounded-xl border border-transparent bg-secondary pl-10 pr-9 text-xs font-medium outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center"
                  aria-label="Clear search"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </label>
            <label>
              <span className="sr-only">Filter category</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value as "All" | Category)}
                className="h-12 w-full rounded-xl border border-transparent bg-secondary px-3 text-xs font-semibold outline-none focus:border-primary"
              >
                <option value="All">All categories</option>
                {CATEGORIES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Filter difficulty</span>
              <select
                value={level}
                onChange={(event) => setLevel(event.target.value as "All" | Level)}
                className="h-12 w-full rounded-xl border border-transparent bg-secondary px-3 text-xs font-semibold outline-none focus:border-primary"
              >
                <option value="All">All levels</option>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </label>
            <label>
              <span className="sr-only">Sort offers</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="h-12 w-full rounded-xl border border-transparent bg-secondary px-3 text-xs font-semibold outline-none focus:border-primary"
              >
                <option value="recommended">Most available</option>
                <option value="rating">Highest rated</option>
                <option value="cost-asc">Cost: low to high</option>
                <option value="cost-desc">Cost: high to low</option>
              </select>
            </label>
          </div>
        </div>
        <div className="mb-6 mt-6 flex items-center justify-between gap-3">
          <p
            role="status"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground"
          >
            <SlidersHorizontal className="size-4" />
            <span className="text-foreground">{filtered.length}</span>{" "}
            {filtered.length === 1 ? "skill" : "skills"} found
          </p>
          {(query || category !== "All" || level !== "All" || sort !== "recommended") && (
            <button
              onClick={clearFilters}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-bold hover:bg-secondary"
            >
              <RotateCcw className="size-3.5" />
              Clear all filters
            </button>
          )}
        </div>
        {filtered.length ? (
          <motion.div layout className="catalogue">
            <AnimatePresence mode="popLayout">
              {filtered.map((offer) => (
                <SkillCard key={offer.id} offer={offer} onBook={setSelectedOffer} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="rounded-[26px] border border-dashed border-border bg-card px-6 py-16 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-secondary">
              <Search className="size-6 text-muted-foreground" />
            </div>
            <h3 className="mt-5 font-display text-2xl font-semibold">
              No skills match that combination.
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Try a broader search, another category or a different difficulty. Your next skill
              might be one filter away.
            </p>
            <button
              onClick={clearFilters}
              className="mt-6 min-h-11 rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground"
            >
              Show every skill
            </button>
          </div>
        )}
      </section>

      {!query &&
        category === "All" &&
        level === "All" &&
        sort === "recommended" &&
        recommendations.offers.length > 0 && (
          <section className="border-t border-border bg-secondary/65 py-16 lg:py-20">
            <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
              <Reveal className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    A thoughtful next step
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.05em]">
                    {recommendations.hasHistory
                      ? "Picked from your learning path"
                      : "Available to learn"}
                  </h2>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {recommendations.hasHistory
                      ? "More sessions in categories you have booked."
                      : "Open sessions, ordered by rating."}
                  </p>
                </div>
                <span className="hidden size-12 place-items-center rounded-full bg-lime text-forest sm:grid">
                  <Check className="size-5" />
                </span>
              </Reveal>
              <div className="mt-8 catalogue">
                {recommendations.offers.map((offer) => (
                  <SkillCard key={offer.id} offer={offer} onBook={setSelectedOffer} />
                ))}
              </div>
            </div>
          </section>
        )}
      <BookingDialog offer={selectedOffer} onClose={() => setSelectedOffer(null)} />
    </>
  );
}

function getOfferCategory(
  state: ReturnType<typeof useSkillSwap>["state"],
  offerId: string,
): Category | undefined {
  return state.offers.find((offer) => offer.id === offerId)?.category;
}
