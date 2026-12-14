import { useId } from "react";
import type { Category } from "@/lib/skillswap/types";
import { cn } from "@/lib/utils";

export function CategoryArtwork({ category, className }: { category: Category; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const lime = `lime-${uid}`;
  const shade = `shade-${uid}`;
  const lavender = `lavender-${uid}`;
  return (
    <svg viewBox="0 0 320 210" className={cn("h-full w-full overflow-visible", className)} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={lime} x1="70" y1="30" x2="220" y2="190" gradientUnits="userSpaceOnUse"><stop stopColor="#E4FFA9" /><stop offset="1" stopColor="#9FD14D" /></linearGradient>
        <linearGradient id={shade} x1="90" y1="40" x2="220" y2="180" gradientUnits="userSpaceOnUse"><stop stopColor="#315F4D" /><stop offset="1" stopColor="#10271F" /></linearGradient>
        <linearGradient id={lavender} x1="100" y1="40" x2="220" y2="180" gradientUnits="userSpaceOnUse"><stop stopColor="#DDD8FF" /><stop offset="1" stopColor="#9B90E5" /></linearGradient>
        <filter id={`shadow-${uid}`} x="-40%" y="-40%" width="180%" height="200%"><feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#10271F" floodOpacity=".16" /></filter>
      </defs>
      <ellipse cx="160" cy="179" rx="91" ry="13" fill="#173D30" opacity=".09" />
      <g filter={`url(#shadow-${uid})`}>
        {category === "Programming" && <>
          <path d="M76 52c0-9 7-16 16-16h140c9 0 16 7 16 16v87H76V52Z" fill={`url(#${shade})`} />
          <rect x="86" y="47" width="152" height="80" rx="5" fill="#F7F6F0" />
          <circle cx="98" cy="58" r="3" fill="#FFBD91" /><circle cx="108" cy="58" r="3" fill="#C9F66F" />
          <path d="m112 79-13 12 13 12M137 79l13 12-13 12M130 72l-9 38" stroke="#173D30" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m161 72 56 0M161 85h40M161 99h50" stroke="#BEB6F4" strokeWidth="5" strokeLinecap="round" />
          <path d="m56 140 22-14h174l23 18-12 20H72l-16-24Z" fill="#C9F66F" />
          <path d="M84 136h153l12 12H74l10-12Z" fill="#A5CE61" />
          <path d="M134 151h58l7 6h-72l7-6Z" fill="#F7F6F0" opacity=".8" />
        </>}
        {category === "Design" && <>
          <path d="m70 137 115-98 25 29-115 98-31 8 6-37Z" fill="#FFBD91" />
          <path d="m185 39 15-14c5-5 13-5 18 0l11 11c5 5 5 13 0 18l-19 14-25-29Z" fill={`url(#${shade})`} />
          <path d="m70 137 25 29-31 8 6-37Z" fill="#F7F6F0" /><path d="m64 174 9-21 10 12-19 9Z" fill="#173D30" />
          <rect x="162" y="86" width="93" height="80" rx="18" transform="rotate(8 162 86)" fill="#F7F6F0" />
          <circle cx="200" cy="121" r="21" fill={`url(#${lavender})`} />
          <path d="M218 146c15-25 30-24 38-8l-25 20-13-12Z" fill="#C9F66F" />
          <path d="m97 61 12-24 12 24 25 4-18 18 4 26-23-12-23 12 4-26-18-18 25-4Z" fill="#C9F66F" opacity=".95" />
        </>}
        {category === "Music" && <>
          <path d="M90 123V90c0-41 25-65 69-65s70 24 70 65v34" stroke={`url(#${shade})`} strokeWidth="22" strokeLinecap="round" />
          <path d="M103 102V86c0-31 19-48 56-48s57 17 57 48v16" stroke="#FFBD91" strokeWidth="7" strokeLinecap="round" />
          <rect x="66" y="102" width="50" height="70" rx="22" fill={`url(#${lavender})`} transform="rotate(-8 66 102)" />
          <rect x="204" y="102" width="50" height="70" rx="22" fill={`url(#${lavender})`} transform="rotate(8 204 102)" />
          <rect x="77" y="113" width="24" height="45" rx="11" fill="#173D30" /><rect x="219" y="113" width="24" height="45" rx="11" fill="#173D30" />
          <path d="M146 104v54c0 12-18 18-29 9-10-8-2-23 15-22 5 0 9 1 14 3V92l42-10v51c0 12-18 18-29 9-10-8-2-23 15-22 5 0 9 1 14 3V70l-42 10v24Z" fill="#C9F66F" />
        </>}
        {category === "Languages" && <>
          <path d="M52 47c0-12 10-22 22-22h112c12 0 22 10 22 22v65c0 12-10 22-22 22h-55l-32 27 3-27H74c-12 0-22-10-22-22V47Z" fill="#F7F6F0" />
          <path d="M81 58c9-16 33-17 43-1M95 105V57M77 77h43M139 53v56M139 56h43M139 82h34M139 108h46" stroke="#173D30" strokeWidth="7" strokeLinecap="round" />
          <path d="M168 102c0-10 8-18 18-18h69c10 0 18 8 18 18v42c0 10-8 18-18 18h-22l3 22-28-22h-22c-10 0-18-8-18-18v-42Z" fill={`url(#${lavender})`} />
          <text x="190" y="137" fill="#173D30" fontSize="31" fontWeight="700" fontFamily="sans-serif">あ</text><text x="228" y="137" fill="#173D30" fontSize="30" fontWeight="700" fontFamily="sans-serif">A</text>
          <circle cx="248" cy="44" r="24" fill="#C9F66F" /><path d="m239 44 6 6 13-15" stroke="#173D30" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </>}
        {category === "Academics" && <>
          <path d="m52 146 108 21 108-21v22l-108 22-108-22v-22Z" fill="#9B90E5" />
          <path d="m52 121 108 21 108-21v25l-108 21-108-21v-25Z" fill="#F7F6F0" />
          <path d="m52 121 18-7 108 21 90-19v5l-108 21-108-21Z" fill="#FFBD91" />
          <path d="m75 91 85 17 85-17v24l-85 17-85-17V91Z" fill="#C9F66F" />
          <path d="m58 53 102-37 102 37-102 38L58 53Z" fill={`url(#${shade})`} />
          <path d="M101 68v36c30 22 88 22 118 0V68l-59 21-59-21Z" fill="#315F4D" />
          <path d="M246 57v54" stroke="#FFBD91" strokeWidth="5" strokeLinecap="round" /><circle cx="246" cy="118" r="10" fill="#FFBD91" />
          <path d="m87 40 12-9M226 38l-12-7" stroke="#C9F66F" strokeWidth="6" strokeLinecap="round" />
        </>}
        {category === "Productivity" && <>
          <circle cx="147" cy="103" r="76" fill="#F7F6F0" /><circle cx="147" cy="103" r="62" fill={`url(#${lime})`} />
          <path d="M147 56v49l34 21" stroke="#173D30" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="147" cy="104" r="8" fill="#173D30" />
          <path d="M113 18h68l10 20h-88l10-20Z" fill="#FFBD91" /><path d="M77 44 55 62M217 44l22 18" stroke="#173D30" strokeWidth="10" strokeLinecap="round" />
          <rect x="207" y="94" width="71" height="82" rx="12" fill={`url(#${lavender})`} transform="rotate(8 207 94)" />
          <path d="m225 119 31 4M222 136l34 4M219 153l25 3" stroke="#F7F6F0" strokeWidth="5" strokeLinecap="round" />
        </>}
        {category === "Photography" && <>
          <path d="M59 72c0-12 10-22 22-22h34l15-21h64l16 21h28c12 0 22 10 22 22v80c0 12-10 22-22 22H81c-12 0-22-10-22-22V72Z" fill={`url(#${shade})`} />
          <path d="M71 69h176" stroke="#527665" strokeWidth="4" />
          <circle cx="160" cy="111" r="55" fill="#F7F6F0" /><circle cx="160" cy="111" r="44" fill={`url(#${lavender})`} /><circle cx="160" cy="111" r="31" fill="#173D30" /><circle cx="149" cy="99" r="11" fill="#BEB6F4" opacity=".55" />
          <rect x="213" y="62" width="25" height="13" rx="5" fill="#C9F66F" /><circle cx="89" cy="88" r="8" fill="#FFBD91" />
          <path d="m49 42 10-17M253 31l13-13M272 166l14 8" stroke="#C9F66F" strokeWidth="6" strokeLinecap="round" />
        </>}
        {category === "Personal Growth" && <>
          <path d="M145 169h56l-5 25h-46l-5-25Z" fill="#FFBD91" /><path d="M151 169v-48M174 169V92M188 169v-33" stroke="#173D30" strokeWidth="8" strokeLinecap="round" />
          <path d="M150 128c-35 2-49-14-48-40 29-3 47 10 48 40ZM175 102c-3-31 13-48 43-49 4 29-12 47-43 49ZM188 143c4-25 20-36 43-31-1 24-17 35-43 31Z" fill={`url(#${lime})`} />
          <path d="M150 151c-27 1-39-10-40-29 24-2 38 8 40 29Z" fill={`url(#${lavender})`} />
          <path d="m71 137 25-26 22 12 35-42" stroke="#173D30" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /><path d="m139 82 18-5-2 18" stroke="#173D30" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="78" cy="54" r="19" fill="#FFBD91" /><path d="M78 43v22M67 54h22" stroke="#F7F6F0" strokeWidth="4" strokeLinecap="round" />
        </>}
      </g>
    </svg>
  );
}
