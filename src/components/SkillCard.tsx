import { motion } from "motion/react";
import { ArrowUpRight, Clock3, Heart, Star } from "lucide-react";
import { CreditToken } from "./Brand";
import { CategoryArtwork } from "./CategoryArtwork";
import { availableSlots, getMember, getOfferRating, isFullyBooked } from "@/lib/skillswap/rules";
import { useSkillSwap } from "@/lib/skillswap/store";
import type { SkillOffer } from "@/lib/skillswap/types";

export function SkillCard({
  offer,
  onBook,
}: {
  offer: SkillOffer;
  onBook: (offer: SkillOffer) => void;
}) {
  const { state, toggleFavourite } = useSkillSwap();
  const mentor = getMember(state, offer.mentorId);
  const rating = getOfferRating(state, offer.id);
  const openSlots = availableSlots(state, offer).length;
  const own = offer.mentorId === state.currentMemberId;
  const full = isFullyBooked(state, offer);
  const favourite = (state.favourites[state.currentMemberId] ?? []).includes(offer.id);

  return (
    <motion.article
      className="listing"
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.985 }}
    >
      <div className="exhibit">
        <CategoryArtwork category={offer.category} />
      </div>
      <div className="about">
        <p>
          {offer.category} <span>·</span> {offer.level}
        </p>
        <h3>{offer.title}</h3>
        <div>
          {mentor?.name} <span>·</span> <Clock3 size={14} />
          {offer.duration} min
        </div>
      </div>
      <div className="score">
        <Star size={15} fill={rating.count ? "#edc38a" : "none"} />
        {rating.average === null
          ? "Unrated"
          : rating.average.toFixed(1) + " (" + rating.count + ")"}
      </div>
      <div className="price">
        <strong>
          <CreditToken />
          {offer.cost} {offer.cost === 1 ? "credit" : "credits"}
        </strong>
        <span>
          {full ? "Fully Booked" : openSlots + (openSlots === 1 ? " slot open" : " slots open")}
        </span>
      </div>
      <div className="book">
        <button onClick={() => onBook(offer)}>
          {own ? "Your offer" : full ? "Check dates" : "Book session"}
          <ArrowUpRight size={16} />
        </button>
      </div>
      <motion.button
        className="save"
        aria-label={
          favourite ? `Remove ${offer.title} from favourites` : `Save ${offer.title} to favourites`
        }
        aria-pressed={favourite}
        onClick={() => toggleFavourite(offer.id)}
        whileTap={{ scale: 0.77 }}
      >
        <Heart size={19} fill={favourite ? "currentColor" : "none"} />
      </motion.button>
    </motion.article>
  );
}
