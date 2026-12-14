import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { ArrowUpRight, Clock3, Heart, Star } from "lucide-react";
import type { PointerEvent } from "react";
import { Avatar, CreditToken } from "./Brand";
import { CategoryArtwork } from "./CategoryArtwork";
import { availableSlots, getMember, getOfferRating, isFullyBooked } from "@/lib/skillswap/rules";
import { useSkillSwap } from "@/lib/skillswap/store";
import type { SkillOffer } from "@/lib/skillswap/types";
import { cn } from "@/lib/utils";

export function SkillCard({ offer, onBook, compact = false }: { offer: SkillOffer; onBook: (offer: SkillOffer) => void; compact?: boolean }) {
  const { state, toggleFavourite } = useSkillSwap();
  const reduced = useReducedMotion();
  const rotateXValue = useMotionValue(0);
  const rotateYValue = useMotionValue(0);
  const rotateX = useSpring(rotateXValue, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(rotateYValue, { stiffness: 220, damping: 24 });
  const mentor = getMember(state, offer.mentorId);
  const rating = getOfferRating(state, offer.id);
  const openSlots = availableSlots(state, offer).length;
  const own = offer.mentorId === state.currentMemberId;
  const full = isFullyBooked(state, offer);
  const favourite = (state.favourites[state.currentMemberId] ?? []).includes(offer.id);

  function tilt(event: PointerEvent<HTMLElement>) {
    if (reduced || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    rotateYValue.set(((event.clientX - rect.left) / rect.width - 0.5) * 3.5);
    rotateXValue.set(-((event.clientY - rect.top) / rect.height - 0.5) * 3.5);
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.28 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-border bg-card card-shadow transition-[border-color,box-shadow] hover:border-forest/30 hover:shadow-xl"
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      onPointerMove={tilt}
      onPointerLeave={() => { rotateXValue.set(0); rotateYValue.set(0); }}
    >
      <div className={cn("relative overflow-hidden border-b border-forest/10 bg-secondary", compact ? "h-40" : "h-[196px]")}>
        <div className="absolute -right-10 -top-16 size-40 rounded-full border border-forest/10" /><div className="absolute -bottom-16 -left-8 size-36 rounded-full bg-peach/15" />
        <motion.div className="h-full w-full px-5 pt-3 transition-transform duration-500 group-hover:scale-[1.035] group-hover:-rotate-1"><CategoryArtwork category={offer.category} /></motion.div>
        <span className="absolute left-4 top-4 rounded-lg border border-forest/10 bg-card/90 px-2.5 py-1.5 text-[10px] font-bold text-card-foreground shadow-sm backdrop-blur-sm">{offer.category}</span>
        <motion.button whileTap={{ scale: 0.75 }} type="button" onClick={() => toggleFavourite(offer.id)} className={cn("absolute right-4 top-4 grid size-10 place-items-center rounded-full border shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring", favourite ? "border-peach bg-peach text-forest" : "border-forest/10 bg-card/90 text-card-foreground hover:bg-peach/40")} aria-label={favourite ? `Remove ${offer.title} from favourites` : `Save ${offer.title} to favourites`} aria-pressed={favourite}>
          <motion.span animate={favourite ? { scale: [1, 1.35, 1], rotate: [0, -10, 0] } : { scale: 1 }}><Heart className={cn("size-[18px]", favourite && "fill-current")} /></motion.span>
        </motion.button>
        {(own || full) && <span className="absolute bottom-3 left-4 rounded-lg bg-dark-forest px-2.5 py-1.5 text-[10px] font-bold text-cream">{own ? "Your Offer" : "Fully Booked"}</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-[19px] font-semibold leading-[1.2] tracking-[-0.035em]">{offer.title}</h3>
          <span className="flex shrink-0 items-center gap-1 text-sm font-bold"><CreditToken className="size-[18px] text-lime" />{offer.cost}</span>
        </div>
        <div className="mt-3 flex items-center gap-2.5">
          {mentor && <Avatar member={mentor} size="sm" />}
          <div className="min-w-0"><p className="truncate text-xs font-semibold">{mentor?.name ?? "SkillSwap mentor"}</p><p className="mt-0.5 text-[10px] text-muted-foreground">Peer mentor</p></div>
        </div>
        {!compact && <p className="mt-4 line-clamp-2 text-xs leading-5 text-muted-foreground">{offer.description}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] text-muted-foreground">
          <span className="font-semibold text-foreground">{offer.level}</span><span className="size-1 rounded-full bg-border" /><span className="inline-flex items-center gap-1"><Clock3 className="size-3.5" />{offer.duration} min</span>
          <span className="ml-auto inline-flex items-center gap-1 font-semibold text-foreground">{rating.average === null ? <><Star className="size-3.5" /> New</> : <><Star className="size-3.5 fill-lime text-forest" />{rating.average.toFixed(1)} <span className="font-normal text-muted-foreground">({rating.count})</span></>}</span>
        </div>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
          <span className={cn("text-[11px] font-semibold", openSlots ? "text-muted-foreground" : "text-destructive")}>{openSlots} {openSlots === 1 ? "slot" : "slots"} open</span>
          <button type="button" onClick={() => onBook(offer)} className={cn("inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-all focus-visible:ring-2 focus-visible:ring-ring", own || full ? "bg-secondary text-secondary-foreground hover:bg-muted" : "bg-primary text-primary-foreground hover:bg-lime hover:text-forest")}>
            {own ? "View offer" : full ? "Check dates" : "Book session"}<ArrowUpRight className="size-3.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
