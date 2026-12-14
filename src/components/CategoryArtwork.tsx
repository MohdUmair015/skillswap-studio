import type { Category } from "@/lib/skillswap/types";
import { cn } from "@/lib/utils";
const art: Record<Category, string> = {
  Programming: "code",
  Design: "design",
  Music: "music",
  Languages: "languages",
  Academics: "study",
  Productivity: "time",
  Photography: "photo",
  "Personal Growth": "growth",
};
export function CategoryArtwork({
  category,
  className,
}: {
  category: Category;
  className?: string;
}) {
  return (
    <img
      className={cn("h-full w-full object-cover", className)}
      loading="lazy"
      alt=""
      src={import.meta.env.BASE_URL + "atlas/" + art[category] + ".webp"}
    />
  );
}
