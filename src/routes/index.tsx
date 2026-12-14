import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowRight, BookOpen, Check, Coins, Compass, RotateCcw, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { lazy, Suspense, useMemo, useState } from "react";
import { CategoryArtwork } from "@/components/CategoryArtwork";
import { CreditToken, ExchangeSymbol } from "@/components/Brand";
import { Reveal } from "@/components/Reveal";
import { SkillCard } from "@/components/SkillCard";
import { BookingDialog } from "@/components/BookingDialog";
import { CATEGORIES, type Category, type Level, type SkillOffer } from "@/lib/skillswap/types";
import { availableSlots, getMember, getOfferRating, isFullyBooked } from "@/lib/skillswap/rules";
import { useSkillSwap } from "@/lib/skillswap/store";
import { cn } from "@/lib/utils";

const HeroScene = lazy(() => import("@/components/HeroScene"));

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Explore Skills — SkillSwap" },
      { name: "description", content: "Discover peer-led programming, design, music, language and academic sessions. Exchange time credits, not money." },
      { property: "og:title", content: "SkillSwap — Your knowledge is your currency" },
      { property: "og:description", content: "Know something. Teach something. Become more. Explore the student skill marketplace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Marketplace,
});

const ART_CLASSES = ["bg-lime/25", "bg-peach/25", "bg-lavender/25", "bg-sage/35"];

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
      return (!normalized || offer.title.toLowerCase().includes(normalized) || mentor?.name.toLowerCase().includes(normalized)) && (category === "All" || offer.category === category) && (level === "All" || offer.level === level);
    });
    return [...result].sort((a, b) => {
      if (sort === "cost-asc") return a.cost - b.cost;
      if (sort === "cost-desc") return b.cost - a.cost;
      if (sort === "rating") return (getOfferRating(state, b.id).average ?? -1) - (getOfferRating(state, a.id).average ?? -1);
      return availableSlots(state, b).length - availableSlots(state, a).length;
    });
  }, [state, query, category, level, sort]);

  const recommendations = useMemo(() => {
    const bookedCategories = new Set(state.bookings.filter((booking) => booking.learnerId === state.currentMemberId).map((booking) => getOfferCategory(state, booking.offerId)));
    const hasHistory = bookedCategories.size > 0;
    const matches = state.offers.filter((offer) => offer.mentorId !== state.currentMemberId && !isFullyBooked(state, offer) && (!hasHistory || bookedCategories.has(offer.category)));
    const pool = matches.length >= 3 ? matches : state.offers.filter((offer) => offer.mentorId !== state.currentMemberId && !isFullyBooked(state, offer));
    return { hasHistory, offers: [...pool].sort((a, b) => (getOfferRating(state, b.id).average ?? 0) - (getOfferRating(state, a.id).average ?? 0)).slice(0, 3) };
  }, [state]);

  function clearFilters() { setQuery(""); setCategory("All"); setLevel("All"); setSort("recommended"); }
  function chooseCategory(value: "All" | Category) {
    setCategory(value);
    window.setTimeout(() => document.getElementById("discover")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }

  return <>
    <section className="relative overflow-hidden border-b border-border">
      <div className="paper-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:linear-gradient(to_right,black,transparent_65%)]" />
      <div className="mx-auto grid max-w-[1440px] items-center gap-4 px-5 pb-10 pt-10 sm:px-8 lg:min-h-[680px] lg:grid-cols-[0.93fr_1.07fr] lg:px-10 lg:pb-6 lg:pt-4">
        <div className="relative z-10 max-w-[650px]">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground"><span className="size-2 rounded-full bg-lime ring-4 ring-lime/20" />The peer skill economy</motion.div>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }} className="mt-6 text-xs font-semibold text-muted-foreground sm:text-sm">Know something. Teach something. Become more.</motion.p>
          <h1 className="mt-3 font-display text-[clamp(3.4rem,7.2vw,6.9rem)] font-semibold leading-[0.88] tracking-[-0.075em]">
            <motion.span className="block" initial={{ opacity: 0, y: 35 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.65 }}>Your knowledge</motion.span>
            <motion.span className="block" initial={{ opacity: 0, y: 35 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.29, duration: 0.65 }}>is your <span className="relative inline-block text-forest dark:text-lime">currency.<svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 15" fill="none" aria-hidden="true"><motion.path d="M4 10C70 1 199 2 296 8" stroke="currentColor" strokeWidth="5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.8, duration: 0.7 }} /></svg></span></motion.span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-7 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">Learn from your peers, share what makes you unique, and grow together — without spending money.</motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.48 }} className="mt-7 flex flex-col gap-3 min-[420px]:flex-row">
            <button onClick={() => document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" })} className="group inline-flex min-h-13 items-center justify-center gap-3 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-lime hover:text-forest">Explore Skills <ArrowDown className="size-4 transition-transform group-hover:translate-y-1" /></button>
            <Link to="/mentor" className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl border border-foreground/20 bg-card/60 px-6 text-sm font-bold transition-colors hover:border-foreground hover:bg-card">Become a Mentor <ArrowRight className="size-4" /></Link>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.65 }} className="mt-8 flex items-center gap-3 border-l-2 border-lime pl-4">
            <div><p className="text-xs font-bold">Designed &amp; Developed by Mohd Umair</p><p className="mt-1 text-[11px] font-medium text-muted-foreground">Roll No. 2601010039</p></div>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.25, duration: 0.9 }} className="hero-glow relative -mx-2 min-w-0 lg:-mr-8">
          <div className="absolute left-[10%] top-[9%] rounded-xl border border-border bg-card px-3 py-2 text-[10px] font-bold shadow-sm sm:left-[6%]"><span className="text-muted-foreground">START WITH</span><span className="ml-2 inline-flex items-center gap-1"><CreditToken className="size-4 text-lime" />10</span></div>
          <Suspense fallback={<div className="grid h-[420px] place-items-center sm:h-[500px] lg:h-[610px]"><div className="grid size-44 place-items-center rounded-full bg-lime text-forest animate-pulse"><ExchangeSymbol className="size-28" /></div></div>}><HeroScene /></Suspense>
          <div className="absolute bottom-[12%] right-[4%] hidden rounded-xl border border-border bg-card px-4 py-3 text-[10px] font-semibold shadow-lg sm:block"><span className="mr-2 inline-block size-2 rounded-full bg-lime" />Teach. Learn. Repeat.</div>
        </motion.div>
      </div>
    </section>

    {!state.introDismissed && <div className="mx-auto max-w-[1440px] px-5 pt-6 sm:px-8 lg:px-10"><div className="relative flex flex-col gap-3 rounded-2xl border border-lime/50 bg-lime/15 p-4 pr-12 text-xs leading-5 sm:flex-row sm:items-center"><Sparkles className="size-5 shrink-0" /><p><strong>New to SkillSwap?</strong> Explore a skill, spend credits to book, then switch to Mentor Desk to teach and earn. Use the avatar above to try another member.</p><button onClick={dismissIntro} className="absolute right-3 top-3 grid size-8 place-items-center rounded-lg hover:bg-lime/30" aria-label="Dismiss introduction"><X className="size-4" /></button></div></div>}

    <Reveal className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
      <div className="grid overflow-hidden rounded-[26px] border border-border bg-card md:grid-cols-3">
        {[
          { number: "01", title: "Discover a skill", copy: "Find a peer who makes your next challenge feel possible.", icon: Compass, color: "bg-lavender/35" },
          { number: "02", title: "Exchange time credits", copy: "Book with credits, never cash. Every member starts with ten.", icon: Coins, color: "bg-lime/30" },
          { number: "03", title: "Teach, learn & grow", copy: "Complete your session, then share what you know to earn.", icon: BookOpen, color: "bg-peach/30" },
        ].map((step, index) => { const Icon = step.icon; return <div key={step.number} className="relative flex gap-5 border-border p-6 max-md:border-b max-md:last:border-b-0 md:p-8 md:not-last:border-r"><span className="absolute right-5 top-4 font-display text-4xl font-bold text-foreground/5">{step.number}</span><span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl", step.color)}><Icon className="size-5" /></span><div><h2 className="font-display text-lg font-semibold tracking-[-0.03em]">{step.title}</h2><p className="mt-2 text-xs leading-5 text-muted-foreground">{step.copy}</p></div>{index < 2 && <ArrowRight className="absolute -right-2.5 top-1/2 z-10 hidden size-5 -translate-y-1/2 rounded-full bg-card text-muted-foreground md:block" />}</div>; })}
      </div>
    </Reveal>

    <section className="bg-dark-forest py-16 text-cream lg:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[11px] font-bold uppercase tracking-[0.16em] text-lime">Follow your curiosity</p><h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">What will you unlock next?</h2></div><p className="max-w-sm text-xs leading-6 text-cream/60">Eight collections. Endless directions. Pick a world and meet someone ready to share it.</p></Reveal>
        <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8 lg:gap-4">
          {CATEGORIES.map((item, index) => <motion.button key={item} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.045 }} whileHover={{ y: -5 }} onClick={() => chooseCategory(item)} className={cn("group overflow-hidden rounded-2xl border text-left transition-colors", category === item ? "border-lime bg-lime/15" : "border-cream/12 bg-cream/[0.045] hover:border-cream/35")} aria-pressed={category === item}>
            <div className={cn("h-24 px-1 pt-2 sm:h-28", ART_CLASSES[index % ART_CLASSES.length])}><CategoryArtwork category={item} /></div><div className="flex min-h-16 items-center justify-between gap-2 p-3"><span className="text-[11px] font-semibold leading-4">{item}</span><ArrowRight className="size-3.5 shrink-0 text-lime opacity-0 transition-opacity group-hover:opacity-100" /></div>
          </motion.button>)}
        </div>
      </div>
    </section>

    <section id="discover" className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
      <Reveal><div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">The skill marketplace</p><h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">Find your next session.</h2></div><p className="max-w-md text-sm leading-6 text-muted-foreground">Real peers, useful skills and small steps that add up. Every offer is bookable with time credits.</p></div></Reveal>
      <div className="sticky top-[84px] z-20 mt-8 rounded-2xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur-xl">
        <div className="grid gap-2 md:grid-cols-[minmax(220px,1fr)_170px_160px_185px]">
          <label className="relative"><span className="sr-only">Search by skill or mentor</span><Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a skill or mentor…" className="h-12 w-full rounded-xl border border-transparent bg-secondary pl-10 pr-9 text-xs font-medium outline-none transition-colors placeholder:text-muted-foreground focus:border-primary" />{query && <button onClick={() => setQuery("")} className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center" aria-label="Clear search"><X className="size-3.5" /></button>}</label>
          <label><span className="sr-only">Filter category</span><select value={category} onChange={(event) => setCategory(event.target.value as "All" | Category)} className="h-12 w-full rounded-xl border border-transparent bg-secondary px-3 text-xs font-semibold outline-none focus:border-primary"><option value="All">All categories</option>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label><span className="sr-only">Filter difficulty</span><select value={level} onChange={(event) => setLevel(event.target.value as "All" | Level)} className="h-12 w-full rounded-xl border border-transparent bg-secondary px-3 text-xs font-semibold outline-none focus:border-primary"><option value="All">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
          <label><span className="sr-only">Sort offers</span><select value={sort} onChange={(event) => setSort(event.target.value)} className="h-12 w-full rounded-xl border border-transparent bg-secondary px-3 text-xs font-semibold outline-none focus:border-primary"><option value="recommended">Most available</option><option value="rating">Highest rated</option><option value="cost-asc">Cost: low to high</option><option value="cost-desc">Cost: high to low</option></select></label>
        </div>
      </div>
      <div className="mb-6 mt-6 flex items-center justify-between gap-3"><p className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground"><SlidersHorizontal className="size-4" /><span className="text-foreground">{filtered.length}</span> {filtered.length === 1 ? "skill" : "skills"} found</p>{(query || category !== "All" || level !== "All" || sort !== "recommended") && <button onClick={clearFilters} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-bold hover:bg-secondary"><RotateCcw className="size-3.5" />Clear all filters</button>}</div>
      {filtered.length ? <motion.div layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"><AnimatePresence mode="popLayout">{filtered.map((offer) => <SkillCard key={offer.id} offer={offer} onBook={setSelectedOffer} />)}</AnimatePresence></motion.div> : <div className="rounded-[26px] border border-dashed border-border bg-card px-6 py-16 text-center"><div className="mx-auto grid size-16 place-items-center rounded-full bg-secondary"><Search className="size-6 text-muted-foreground" /></div><h3 className="mt-5 font-display text-2xl font-semibold">No skills match that combination.</h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Try a broader search, another category or a different difficulty. Your next skill might be one filter away.</p><button onClick={clearFilters} className="mt-6 min-h-11 rounded-xl bg-primary px-5 text-xs font-bold text-primary-foreground">Show every skill</button></div>}
    </section>

    <section className="border-t border-border bg-secondary/65 py-16 lg:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <Reveal className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">A thoughtful next step</p><h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.05em]">{recommendations.hasHistory ? "Picked from your learning path" : "Popular places to begin"}</h2><p className="mt-2 text-xs text-muted-foreground">{recommendations.hasHistory ? "Based on categories from your previous bookings — no AI, just useful connections." : "Available offers with strong community ratings."}</p></div><span className="hidden size-12 place-items-center rounded-full bg-lime text-forest sm:grid"><Check className="size-5" /></span></Reveal>
        <div className="mt-8 grid gap-5 md:grid-cols-3">{recommendations.offers.map((offer) => <SkillCard key={offer.id} offer={offer} onBook={setSelectedOffer} compact />)}</div>
      </div>
    </section>
    <BookingDialog offer={selectedOffer} onClose={() => setSelectedOffer(null)} />
  </>;
}

function getOfferCategory(state: ReturnType<typeof useSkillSwap>["state"], offerId: string): Category | undefined {
  return state.offers.find((offer) => offer.id === offerId)?.category;
}
